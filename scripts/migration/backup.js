/**
 * *BACKUP SCRIPT* (READ-ONLY)
 *
 * Exports every Firestore collection used by the app, plus config and users,
 * to timestamped JSON files under the gitignored `migration-backup/` folder.
 *
 * DRY RUN by default. No data is read or written to production unless
 * FIRESTORE_EMULATOR_HOST or a real project config is explicitly provided.
 *
 * Usage:
 *   node scripts/migration/backup.js
 *   node scripts/migration/backup.js --apply          # actually read production
 *   node scripts/migration/backup.js --emulator       # run against emulators only
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import admin from 'firebase-admin';

// -----------------------------------------------------------
// Configuration / env
// -----------------------------------------------------------

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'school-ms-16e28';
const BACKUP_DIR = path.resolve(process.cwd(), 'migration-backup');
const COLLECTIONS = [
  'users',
  'config',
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

// Ensure backup directory exists
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// -----------------------------------------------------------
// Helpers
// -----------------------------------------------------------

/**
 * Reads a collection and returns docs as { id, ...data }.
 * Skips docs that are Firebase internal (e.g. __name__, __exclude__).
 */
async function readCollection(colRef) {
  const snap = await colRef.get();
  return snap.docs.map((d) => {
    const data = d.data();
    // Strip Firebase metadata fields that aren't meaningful for backup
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
 * Reads a single doc by path.
 */
async function readDoc(docPath) {
  const snap = await admin.firestore().doc(docPath).get();
  if (!snap.exists()) return null;
  const data = snap.data();
  const clean = {};
  for (const [k, v] of Object.entries(data)) {
    if (typeof v !== 'function' && k !== '__' && k !== '__name__' && k !== '__exclude__') {
      clean[k] = v;
    }
  }
  return { id: snap.id, ...clean };
}

// -----------------------------------------------------------
// Main
// -----------------------------------------------------------

async function main() {
  const apply = process.argv.includes('--apply');
  const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;

  // Dry run by default — no writes, just generate a placeholder structure
  if (!apply && !emulatorHost) {
    console.log('DRY RUN: would backup collections to', BACKUP_DIR);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    fs.writeFileSync(
      path.join(BACKUP_DIR, `backup-dryrun-${timestamp}.json`),
      JSON.stringify({ note: 'dry run — no data exported', collections: COLLECTIONS }, null, 2)
    );
    console.log(`Written to: ${path.join(BACKUP_DIR, `backup-dryrun-${timestamp}.json`)}`);
    console.log(
      '\nRun with --apply to export against production,\n' +
      'or set FIRESTORE_EMULATOR_HOST and run without --apply for emulators.'
    );
    process.exit(0);
  }

  // Initialize admin app
  let app;
  if (emulatorHost) {
    // When running against emulators, we initialize without connecting to a real project.
    // The emulators will be targeted via the environment host strings.
    app = admin.initializeApp({
      projectId: PROJECT_ID,
    });
  } else {
    // Use default app (credential from GOOGLE_APPLICATION_CREDENTIALS)
    if (!admin.apps.length) {
      admin.initializeApp();
    }
    app = admin.app();
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = { exportedAt: new Date().toISOString(), projectId: PROJECT_ID, collections: {} };

  // 1. Export configured collections
  for (const col of COLLECTIONS) {
    try {
      const colRef = admin.firestore().collection(col);
      const docs = await readCollection(colRef);
      backup.collections[col] = {
        count: docs.length,
        docs,
      };
      console.log(`  exported ${col}: ${docs.length} documents`);
    } catch (err) {
      backup.collections[col] = { error: err.message };
      console.error(`  ERROR exporting ${col}:`, err);
    }
  }

  // 2. Export config docs (app_config, grading_settings, setup)
  const configGroup = admin.firestore().collection('config');
  const configDocNames = ['app_config', 'grading_settings', 'setup'];
  for (const docName of configDocNames) {
    try {
      const doc = await readDoc(`config/${docName}`);
      if (doc) {
        backup.collections[`config_${docName}`] = {
          count: 1,
          docs: [doc],
        };
        console.log(`  exported config_${docName}: 1 document`);
      } else {
        backup.collections[`config_${docName}`] = { count: 0, docs: [], note: 'not found' };
        console.log(`  config_${docName}: not found (ok if fresh setup)`);
      }
    } catch (err) {
      backup.collections[`config_${docName}`] = { error: err.message };
      console.error(`  ERROR exporting config_${docName}:`, err);
    }
  }

  // 3. Export users collection
  try {
    const usersDocs = await readCollection(admin.firestore().collection('users'));
    backup.collections.users = {
      count: usersDocs.length,
      docs: usersDocs,
    };
    console.log(`  exported users: ${usersDocs.length} documents`);
  } catch (err) {
    backup.collections.users = { error: err.message };
    console.error('  ERROR exporting users:', err);
  }

  // Write backup file
  const outFile = path.join(BACKUP_DIR, `backup-${timestamp}.json`);
  fs.writeFileSync(outFile, JSON.stringify(backup, null, 2));
  console.log(`\nBackup written to: ${outFile}`);

  if (!apply) {
    console.log(
      '\nRun with --apply to export against production,\n' +
      'or set FIRESTORE_EMULATOR_HOST and run without --apply for emulators.'
    );
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});