/**
 * *MIGRATION SCRIPT — Data* (READ-ONLY by default)
 *
 * Moves the existing single school's production data into the multi-tenant shape,
 * ADDITIVELY, so the old app on main keeps working while and after it runs.
 *
 * DRY RUN by default. No writes of any kind unless `--apply` is passed.
 *
 * Usage:
 *   node scripts/migration/migrate.js --school-id stpeters           # dry run (reads only)
 *   node scripts/migration/migrate.js --apply --school-id stpeters   # write to production
 *   node scripts/migration/migrate.js --apply --school-id=stpeters   # same, "=" form
 *   FIRESTORE_EMULATOR_HOST=localhost:8086 node scripts/migration/migrate.js --apply --school-id stpeters
 *
 * Credentials (production): set GOOGLE_APPLICATION_CREDENTIALS to the path of a
 * service account JSON file, or run `gcloud auth application-default login`.
 *
 * The --school-id argument is required with --apply. Without --apply and without
 * --school-id, the script just prints a reminder. The schoolId must match the
 * existing single school.
 *
 * Backup: before any --apply write, a full backup is exported to
 * migration-backup/<timestamp>/ and the script aborts if the backup fails.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// -----------------------------------------------------------
// CLI argument parser: supports --name value and --name=value
// -----------------------------------------------------------

/**
 * Reads a CLI option in either "--name value" or "--name=value" form.
 * Returns null if not found or if the value is empty/whitespace.
 */
function getArg(name) {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith(`--${name}=`)) {
      const val = args[i].slice(`--${name}=`.length);
      return val && val.trim() !== '' ? val.trim() : null;
    }
    if (args[i] === `--${name}`) {
      const next = args[i + 1];
      if (next && !next.startsWith('--')) {
        const trimmed = next.trim();
        return trimmed !== '' ? trimmed : null;
      }
      return null;
    }
  }
  return null;
}

// -----------------------------------------------------------
// CLI flags
// -----------------------------------------------------------

const apply = process.argv.includes('--apply');
const providedSchoolId = getArg('school-id');

// schoolId is required for any actual writes. Dry run can omit it.
let schoolId;
if (providedSchoolId) {
  schoolId = providedSchoolId;
} else if (!apply) {
  // Dry run without --school-id: show intent and exit
  console.log('DRY RUN: would migrate data for one school.');
  console.log('Run with --apply --school-id <id> to actually migrate.');
  process.exit(0);
} else {
  // --apply without --school-id: error, require the flag
  console.error('ERROR: --school-id is required with --apply.');
  console.error('Provide the school ID for the existing school.');
  console.error('Example: node scripts/migration/migrate.js --apply --school-id my-school');
  process.exit(1);
}

// -----------------------------------------------------------
// Configuration
// -----------------------------------------------------------

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'school-ms-16e28';
const BACKUP_ROOT = path.resolve(process.cwd(), 'migration-backup');

// Collections from Task 1 inventory (all academic/doc collections the app uses)
const ACADEMIC_COLLECTIONS = [
  'students',
  'exams',
  'exam_results',
  'portfolios',
  'classes',
  'projectWork',
  'fee_structures',
  'fee_payments',
  'attendance',
  'staff',
  'subjects',
];

const BATCH_SIZE = 400; // Firestore limit is 500 writes per batch, we use 400 for safety

// -----------------------------------------------------------
// Firebase init
// -----------------------------------------------------------

// Initialize the admin app once with default credentials.
// If FIRESTORE_EMULATOR_HOST is set, the emulator will be used automatically.
initializeApp({
  projectId: PROJECT_ID,
  credential: applicationDefault(),
});

const db = getFirestore();
// Ensure undefined property values don't crash writes (e.g. missing logoUrl)
db.settings({ ignoreUndefinedProperties: true });

// -----------------------------------------------------------
// Helpers
// -----------------------------------------------------------

/**
 * Reads a collection and returns docs as { id, ...data }.
 * Strips Firebase metadata fields that aren't meaningful for backup.
 */
async function readCollection(colRef) {
  const snap = await colRef.get();
  return snap.docs.map((d) => {
    const data = d.data();
    // Strip Firebase metadata fields
    const clean = {};
    for (const [k, v] of Object.entries(data)) {
      if (typeof v !== 'function' && k !== '__' && k !== '__name__' && k !== '__exclude__') {
        clean[k] = v;
      }
    }
    return { id: d.id, ...clean };
  });
}

/**
 * Reads a single doc by path; returns null if not found.
 * Uses `snap.exists` as a property (not a method).
 */
async function readDoc(docPath) {
  const snap = await db.doc(docPath).get();
  return snap.exists ? { id: snap.id, ...snap.data() } : null;
}

/**
 * Writes a doc only in apply mode. In dry run, does nothing but returns 'updated'
 * so the report accurately shows what WOULD change.
 */
async function writeDoc(docPath, data) {
  if (!apply) {
    console.log(`[dry-run] would write ${docPath}`);
    return 'updated';
  }
  await db.doc(docPath).set(data);
  return 'written';
}

/**
 * Saves a JSON backup of a collection (apply mode only).
 * Skipped entirely in dry run mode.
 */
function backupCollection(backupDir, colName, docs) {
  if (!apply) return; // skip backup in dry run
  fs.mkdirSync(backupDir, { recursive: true });
  fs.writeFileSync(
    path.join(backupDir, `${colName}.json`),
    JSON.stringify(docs, null, 2),
    'utf8'
  );
}

/**
 * Determines the status of adding schoolId to a single doc.
 * Operates on IN-MEMORY doc data (no re-read from Firestore).
 * Returns: 'updated' | 'skipped' | 'error: conflicting schoolId "..."'
 */
function addSchoolIdToDoc(docData, schoolId) {
  // If doc already has schoolId
  if (docData.schoolId !== undefined && docData.schoolId !== null) {
    if (docData.schoolId !== schoolId) {
      // Conflicting schoolId — return error string
      return `error: conflicting schoolId "${docData.schoolId}" on ${docData.id}`;
    }
    // Same schoolId already present — skip idempotently
    return 'skipped';
  }

  // Doc lacks schoolId -> would add it
  return 'updated';
}

/**
 * Batch-adds schoolId to docs that lack it, in chunks of BATCH_SIZE.
 * In dry run: collects decisions, reports counts, makes NO writes.
 * In apply mode: collects docs to update, commits db.batch() in chunks of 400.
 *
 * Returns: { scanned, updated, skipped, errored }
 */
async function batchAddSchoolId(colName, docs, schoolId) {
  const results = { scanned: docs.length, updated: 0, skipped: 0, errored: 0 };
  const docsToUpdate = [];

  // Decide for each doc: update, skip, or error
  for (const doc of docs) {
    const status = addSchoolIdToDoc(doc, schoolId);
    switch (status) {
      case 'updated':
        docsToUpdate.push(doc);
        break;
      case 'skipped':
        results.skipped++;
        break;
      default:
        // status is 'error: conflicting schoolId ...'
        results.errored++;
        console.error(`  ERROR: ${status}`);
        break;
    }
  }

  results.updated = docsToUpdate.length;
  results.skipped = docs.length - results.updated - results.errored;

  // In apply mode, write in batches; in dry run, just report
  if (apply && docsToUpdate.length > 0) {
    for (let i = 0; i < docsToUpdate.length; i += BATCH_SIZE) {
      const batch = db.batch();
      const chunk = docsToUpdate.slice(i, i + BATCH_SIZE);

      for (const doc of chunk) {
        const docRef = db.doc(`${colName}/${doc.id}`);
        batch.update(docRef, { schoolId: schoolId });
      }

      await batch.commit();
    }
  }

  return results;
}

// -----------------------------------------------------------
// Step 1: Create schools/{schoolId} if absent
// Called once from main()
// -----------------------------------------------------------

async function ensureSchool() {
  const schoolDocRef = db.doc(`schools/${schoolId}`);
  const existing = await schoolDocRef.get();

  if (existing.exists) {
    console.log(`  schools/${schoolId}: already exists — skipping creation`);
    return;
  }

  // School did not exist — warn loudly in apply mode so a typo in the ID
  // is noticed before a brand-new school doc is created.
  if (apply) {
    console.warn(
      `WARNING: schools/${schoolId} did not exist — creating new school from config/app_config schoolName`
    );
  }

  // Read the school name from config/app_config (single-tenant top-level)
  const configApp = await readDoc('config/app_config');
  if (!configApp) {
    console.error('ERROR: config/app_config not found — cannot derive school name.');
    process.exit(1);
  }

  const schoolName = configApp.schoolName || 'Unknown School';
  const now = new Date().toISOString();

  await writeDoc(`schools/${schoolId}`, {
    type: 'school',
    status: 'active',
    name: schoolName,
    schoolId,
    createdAt: now,
  });

  console.log(
    `${apply ? 'Created' : 'WOULD create'} schools/${schoolId} with status='active', name='${schoolName}'`
  );
}

// -----------------------------------------------------------
// Step 2: Copy config docs into schools/{schoolId}/config/ if absent
// -----------------------------------------------------------

async function copySchoolConfig() {
  const base = `schools/${schoolId}/config`;
  const verb = apply ? 'Copied' : 'WOULD copy';

  // Ensure the school doc exists first (idempotent — ensureSchool already ran)
  // Note: ensureSchool is called once in main(); we trust it ran.

  // Copy app_config
  const srcAppConfig = await readDoc('config/app_config');
  if (srcAppConfig) {
    const destAppConfig = `${base}/app_config`;
    const destExists = await readDoc(destAppConfig);
    if (!destExists) {
      const now = new Date().toISOString();
      await writeDoc(destAppConfig, {
        type: 'config',
        schoolName: srcAppConfig.schoolName,
        schoolMotto: srcAppConfig.schoolMotto || '',
        schoolAddress: srcAppConfig.schoolAddress || '',
        schoolPhone: srcAppConfig.schoolPhone || '',
        schoolEmail: srcAppConfig.schoolEmail || '',
        academicYear: srcAppConfig.academicYear,
        currentTerm: srcAppConfig.currentTerm,
        logoUrl: srcAppConfig.logoUrl, // preserved (ignored if undefined)
        createdAt: now,
        updatedAt: now,
      });
      console.log(`  ${verb} config/app_config → ${destAppConfig} (preserving logoUrl)`);
    } else {
      console.log(`  ${destAppConfig}: already exists — skipping`);
    }
  }

  // Copy grading_settings
  const srcGrading = await readDoc('config/grading_settings');
  if (srcGrading) {
    const destGrading = `${base}/grading_settings`;
    const destExists = await readDoc(destGrading);
    if (!destExists) {
      const now = new Date().toISOString();
      await writeDoc(destGrading, {
        type: 'grading_settings',
        version: srcGrading.version || 1,
        caWeight: srcGrading.caWeight !== undefined ? srcGrading.caWeight : 0.2,
        examWeight: srcGrading.examWeight !== undefined ? srcGrading.examWeight : 0.8,
        certificateRule: srcGrading.certificateRule || { minSubjectsAtDOrAbove: 1 },
        gradeBands: srcGrading.gradeBands || [
          { letter: 'A', min: 80, descriptor: 'exceptional', note: 'VERIFY WITH UNEB' },
          { letter: 'B', min: 65, descriptor: 'outstanding', note: 'VERIFY WITH UNEB' },
          { letter: 'C', min: 50, descriptor: 'satisfactory', note: 'VERIFY WITH UNEB' },
          { letter: 'D', min: 35, descriptor: 'basic', note: 'VERIFY WITH UNEB' },
          { letter: 'E', min: 0, descriptor: 'elementary', note: 'VERIFY WITH UNEB' },
        ],
        createdAt: now,
        updatedAt: now,
      });
      console.log(`  ${verb} config/grading_settings → ${destGrading}`);
    } else {
      console.log(`  ${destGrading}: already exists — skipping`);
    }
  }

  // Copy setup
  const srcSetup = await readDoc('config/setup');
  if (srcSetup) {
    const destSetup = `${base}/setup`;
    const destExists = await readDoc(destSetup);
    if (!destExists) {
      const now = new Date().toISOString();
      await writeDoc(destSetup, {
        type: 'setup',
        setupComplete: srcSetup.setupComplete,
        createdAt: now,
        updatedAt: now,
      });
      console.log(`  ${verb} config/setup → ${destSetup}`);
    } else {
      console.log(`  ${destSetup}: already exists — skipping`);
    }
  }
}

// -----------------------------------------------------------
// Step 3: Add schoolId to every academic document
// -----------------------------------------------------------

async function addSchoolIdToAll(backupDir) {
  const report = {};

  for (const col of ACADEMIC_COLLECTIONS) {
    console.log(`\nReading collection: ${col}...`);
    let docs;
    try {
      docs = await readCollection(db.collection(col));
    } catch (err) {
      console.error(`  ERROR reading ${col}:`, err.message);
      report[col] = { scanned: 0, updated: 0, skipped: 0, errored: 1 };
      continue;
    }

    console.log(`  Found ${docs.length} documents`);

    // Backup before touching anything (apply mode only)
    if (apply && docs.length > 0) {
      backupCollection(backupDir, col, docs);
    }

    // Separate docs into: already have schoolId, need schoolId, conflicting
    const needing = [];
    let alreadyOk = 0;
    let conflicts = 0;

    for (const d of docs) {
      if (d.schoolId === undefined || d.schoolId === null) {
        needing.push(d);
      } else if (d.schoolId === schoolId) {
        alreadyOk++;
      } else {
        conflicts++;
        console.error(
          `  ERROR: conflicting schoolId "${d.schoolId}" on ${col}/${d.id} (expected "${schoolId}")`
        );
      }
    }

    console.log(
      `  ${alreadyOk} already have schoolId, ${needing.length} need schoolId, ${conflicts} conflicting`
    );

    // Batch-add schoolId to the docs that need it
    const updated =
      needing.length > 0 ? await batchAddSchoolId(col, needing, schoolId) : 0;

    if (needing.length > 0) {
      console.log(`  ${apply ? 'Updated' : 'WOULD update'}: ${updated}`);
    } else {
      console.log('  No documents needed schoolId addition.');
    }

    report[col] = {
      scanned: docs.length,
      updated,
      skipped: alreadyOk,
      errored: conflicts,
    };
  }

  return report;
}

// -----------------------------------------------------------
// Main
// -----------------------------------------------------------

async function main() {
  console.log('========================================');
  console.log(' Multitenancy Data Migration');
  console.log('----------------------------------------');
  console.log(` Project:    ${PROJECT_ID}`);
  console.log(` School ID:  ${schoolId}`);
  console.log(` Apply mode: ${apply ? 'YES' : 'DRY RUN (no writes)'}`);
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    console.log(` Emulator:   ${process.env.FIRESTORE_EMULATOR_HOST}`);
  }
  console.log('----------------------------------------');

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = apply ? path.join(BACKUP_ROOT, stamp) : undefined;
  if (apply) console.log(` Backup dir: ${backupDir}`);

  // *** Bug 9: Backup before any writes in apply mode ***
  // In apply mode, export ALL collections + config to backup dir,
  // and abort if any backup fails.
  if (apply) {
    console.log('\n--- Backing up existing data (apply mode only) ---');
    try {
      fs.mkdirSync(backupDir, { recursive: true });
    } catch (err) {
      console.error('FATAL: could not create backup directory:', err.message);
      process.exit(1);
    }

    // Backup config docs
    for (const docName of ['app_config', 'grading_settings', 'setup']) {
      try {
        const doc = await readDoc(`config/${docName}`);
        if (doc) {
          backupCollection(backupDir, `config_${docName}`, [doc]);
        } else {
          backupCollection(backupDir, `config_${docName}`, []);
        }
      } catch (err) {
        console.error(`FATAL: could not backup config/${docName}:`, err.message);
        process.exit(1);
      }
    }

    // Backup all academic collections
    for (const col of ACADEMIC_COLLECTIONS) {
      try {
        const colDocs = await readCollection(db.collection(col));
        backupCollection(backupDir, col, colDocs);
      } catch (err) {
        console.error(`FATAL: could not backup collection ${col}:`, err.message);
        process.exit(1);
      }
    }
    console.log('  Backup complete.');
  }

  console.log('\nStep 1: school document');
  await ensureSchool();

  console.log('\nStep 2: school config');
  await copySchoolConfig();

  console.log('\nStep 3: schoolId on academic documents');
  const report = await addSchoolIdToAll(backupDir);

  // -----------------------------------------------------------
  // Final report
  // -----------------------------------------------------------
  console.log('\n========================================');
  console.log(apply ? ' MIGRATION REPORT' : ' DRY RUN REPORT (nothing was written)');
  console.log('========================================');
  let totalScanned = 0;
  let totalUpdated = 0;
  let totalSkipped = 0;
  let totalErrored = 0;

  for (const [col, r] of Object.entries(report)) {
    console.log(`\n  ${col}:`);
    console.log(`    Scanned:   ${r.scanned}`);
    console.log(`    ${apply ? 'Updated: ' : 'To update:'} ${r.updated}`);
    console.log(`    Skipped:   ${r.skipped}`);
    console.log(`    Errored:   ${r.errored}`);
    totalScanned += r.scanned;
    totalUpdated += r.updated;
    totalSkipped += r.skipped;
    totalErrored += r.errored;
  }

  console.log('\n  TOTAL:');
  console.log(`    Scanned:   ${totalScanned}`);
  console.log(`    ${apply ? 'Updated: ' : 'To update:'} ${totalUpdated}`);
  console.log(`    Skipped:   ${totalSkipped}`);
  console.log(`    Errored:   ${totalErrored}`);
  console.log('========================================');

  // In apply mode, non-zero errors = hard exit
  // In dry run, we always exit 0 (nothing was written)
  if (apply && totalErrored > 0) {
    console.error(`\n${totalErrored} error(s) encountered. Review above.`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal migration error:', err);
  process.exit(1);
});