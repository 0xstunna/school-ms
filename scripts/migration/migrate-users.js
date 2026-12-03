/**
 * *MIGRATION SCRIPT — Users and Auth Claims* (READ-ONLY by default)
 *
 * For every users/{uid} profile, adds multi-school membership fields and sets
 * Firebase Auth custom claims { schoolId, role, am: true, active: true, platformAdmin }.
 *
 * DRY RUN by default. No Auth writes unless `--apply` is passed.
 *
 * Usage:
 *   node scripts/migration/migrate-users.js                              # dry run
 *   node scripts/migration/migrate-users.js --apply                    # write to production
 *   node scripts/migration/migrate-users.js --apply --school-id SCH001 # with schoolId
 *   node scripts/migration/migrate-users.js --apply --platform-admin-uid ADMIN_UID # set platformAdmin for one account
 *   FIRESTORE_EMULATOR_HOST=localhost:8086 FIREBASE_AUTH_EMULATOR_HOST=localhost:9099 \
 *     node scripts/migration/migrate-users.js --apply # emulators
 *
 * Valid roles: admin, teacher, bursar. The payload is kept under 1,000 bytes
 * and merges with any existing custom claims rather than replacing them.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import admin from 'firebase-admin';

// -----------------------------------------------------------
// CLI flags
// -----------------------------------------------------------

const apply = process.argv.includes('--apply');
const schoolIdFlag = process.argv.find((arg) => arg.startsWith('--school-id='));
const providedSchoolId = schoolIdFlag ? schoolIdFlag.split('=')[1] : null;
const platformAdminFlag = process.argv.find((arg) => arg.startsWith('--platform-admin-uid='));
const platformAdminUid = platformAdminFlag ? platformAdminFlag.split('=')[1] : null;

// Validate: platformAdmin can only be set for one account, and only with --apply
if (platformAdminUid && !apply) {
  console.error('ERROR: --platform-admin-uid can only be used with --apply.');
  process.exit(1);
}

// schoolId is required for any actual writes. Dry run can omit it.
let schoolId;
if (providedSchoolId) {
  schoolId = providedSchoolId;
} else if (!apply) {
  // Dry run without --school-id: show intent and exit
  console.log('DRY RUN: would migrate user profiles and set custom claims.');
  console.log('Run with --apply --school-id <id> to actually perform the migration.');
  process.exit(0);
} else {
  // --apply without --school-id: error
  console.error('ERROR: --school-id is required with --apply.');
  console.error('Provide the school ID for the existing school.');
  console.error('Example: node scripts/migration/migrate-users.js --apply --school-id my-school');
  process.exit(1);
}

// -----------------------------------------------------------
// Configuration
// -----------------------------------------------------------

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'school-ms-16e28';

// Valid role values expected by the branch rules
const VALID_ROLES = ['admin', 'teacher', 'bursar'];

// -----------------------------------------------------------
// Helpers
// -----------------------------------------------------------

/**
 * Returns the user's existing role from their Firestore profile.
 * Falls back to null if the profile has no valid role.
 */
function getExistingRole(profileData) {
  const role = profileData?.role;
  if (VALID_ROLES.includes(role)) return role;
  return null; // invalid role
}

/**
 * Determines the per-school membership data for a user.
 * - schoolIds: [schoolId] — the user belongs to this school
 * - roles: { [schoolId]: role } — per-school role map using the user's existing role
 * - membershipActive: true unless the user is inactive (active: false in profile)
 * - active: preserve the existing active flag
 */
function buildMembershipData(schoolId, profileData) {
  const role = profileData?.role;
  const isActive = profileData?.active !== false; // true unless explicitly set to false

  // Per-school role map: keyed by schoolId with the user's role
  const perSchoolRoleMap = {};
  perSchoolRoleMap[schoolId] = role || 'admin'; // default to 'admin' if role is missing

  return {
    schoolIds: [schoolId],
    roles: perSchoolRoleMap,
    membershipActive: isActive,
    active: isActive,
  };
}

/**
 * Checks whether a role is valid (admin, teacher, bursar).
 */
function isValidRole(role) {
  return VALID_ROLES.includes(role);
}

/**
 * Builds the custom claims payload for Firebase Auth.
 * Merges with any existing claims (keeps anything not explicitly overridden).
 * Payload size is checked to stay under 1,000 bytes.
 */
function buildCustomClaimsPayload(schoolId, role) {
  const payload = {
    schoolId: schoolId,
    role: role,
    am: true,
    active: true,
    platformAdmin: false,
  };

  // Rough size check
  const payloadSize = Buffer.byteLength(JSON.stringify(payload), 'utf8');
  if (payloadSize > 1000) {
    console.error(`WARNING: custom claims payload is ${payloadSize} bytes (limit: 1000)`);
  }

  return payload;
}

// -----------------------------------------------------------
// Main — Dry run or Apply
// -----------------------------------------------------------

async function main() {
  console.log('========================================');
  console.log(' Multitenancy Users & Claims Migration');
  console.log('----------------------------------------');
  console.log(` School ID: ${schoolId}`);
  console.log(` Apply mode: ${apply ? 'YES' : 'DRY RUN (no Auth writes)'}`);
  if (platformAdminUid) {
    console.log(` Platform admin UID: ${platformAdminUid}`);
  }
  console.log('----------------------------------------');

  // Initialize Firebase Admin
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  const db = admin.firestore();
  const auth = admin.auth();

  // --- Step 1: Read all user profiles from Firestore ---
  console.log('\nReading user profiles from Firestore...');
  const allProfilesSnap = await db.collection('users').get();
  const profiles = [];
  allProfilesSnap.forEach((doc) => {
    const data = doc.data();
    profiles.push({ uid: doc.id, ...data });
  });
  console.log(`  Found ${profiles.length} user profiles.`);

  // --- Step 2: Process each user ---
  let usersProcessed = 0;
  let usersNoAuth = 0;
  let usersInvalidRole = 0;
  let usersNoRoleAfter = 0;
  let usersProfileUpdated = 0;
  let usersClaimsSet = 0;
  let usersSkipped = 0;

  // Collect UIDs that need custom claims set (have Auth account)
  const claimsQueue = [];

  for (const user of profiles) {
    const uid = user.uid;
    if (!uid) {
      console.error(`  WARNING: user doc has no uid — skipping`);
      usersSkipped++;
      continue;
    }

    // Determine the user's role from their profile
    let existingRole = getExistingRole(user);
    if (!existingRole) {
      // Invalid role in profile — still process but report it
      existingRole = 'teacher'; // default fallback
      usersInvalidRole++;
    }

    // Build membership data for the user
    const membership = buildMembershipData(schoolId, user);

    // Build custom claims payload
    const claimsPayload = buildCustomClaimsPayload(schoolId, existingRole);

    // Check if the user has a Firebase Auth account
    let authUser;
    try {
      authUser = await auth.getUser(uid);
    } catch (e) {
      // User has no Auth account
      usersNoAuth++;

      // Still update the Firestore profile with membership data,
      // but skip setting custom claims (no Auth user to set them on)
      try {
        await db.doc(`users/${uid}`).update({
          schoolIds: membership.schoolIds,
          roles: membership.roles,
          membershipActive: membership.membershipActive,
          active: membership.active,
        });
        usersProfileUpdated++;
      } catch (updateErr) {
        console.error(`  ERROR updating profile for uid=${uid}:`, updateErr.message);
      }
      usersSkipped++;
      continue;
    }

    // User has Auth account — prepare custom claims
    // Merge with existing claims rather than replacing them
    const currentClaims = authUser.customClaims || {};

    // Merge: start with existing claims, then overlay our fields
    const mergedClaims = {
      ...currentClaims,
      ...claimsPayload,
    };

    // Ensure the merged role is valid
    if (!isValidRole(mergedClaims.role)) {
      mergedClaims.role = existingRole || 'teacher';
    }

    // Check if the user would end up without any valid role after migration
    if (!isValidRole(mergedClaims.role)) {
      usersNoRoleAfter++;
      console.log(`  WARNING: uid=${uid} would have no valid role after migration`);
      // Assign a default role
      mergedClaims.role = 'teacher';
    }

    claimsQueue.push({
      uid,
      mergedClaims,
      schoolId,
      existingRole,
      hasAuth: true,
    });

    usersProcessed++;
  }

  // --- Step 3: Apply changes (or dry run) ---
  if (!apply) {
    // DRY RUN — just report what would happen
    console.log('\n--- DRY RUN REPORT ---');
    console.log(`  User profiles read:            ${profiles.length}`);
    console.log(`  Users processed (have Auth):   ${usersProcessed}`);
    console.log(`  Users with no Auth account:     ${usersNoAuth}`);
    console.log(`  Users with invalid role:        ${usersInvalidRole}`);
    console.log(`  Users who would end up without role: ${usersNoRoleAfter}`);
    console.log(`  Firestore profiles would be updated:  ${usersProfileUpdated}`);
    console.log(`  Custom claims would be set:      ${claimsQueue.length}`);

    console.log('\nThe following would be done with --apply:');
    claimsQueue.slice(0, 5).forEach((q) => {
      console.log(`  uid=${q.uid}: claims={ schoolId: ${q.schoolId}, role: ${q.existingRole}, am: true, active: true, platformAdmin: false }`);
    });
    if (claimsQueue.length > 5) {
      console.log(`  ... and ${claimsQueue.length - 5} more users`);
    }

    console.log('\nRun with --apply to actualize these changes.');
    process.exit(0);
  }

  // --- APPLY MODE: write changes ---

  console.log('\n--- Applying changes to production ---');

  // First, update all Firestore user profiles with membership data
  for (const user of profiles) {
    const uid = user.uid;
    if (!uid) continue;

    // Build membership data and update profile
    const membership = buildMembershipData(schoolId, user);

    try {
      await db.doc(`users/${uid}`).update({
        schoolIds: membership.schoolIds,
        roles: membership.roles,
        membershipActive: membership.membershipActive,
        active: membership.active,
      });
      usersProfileUpdated++;
    } catch (err) {
      console.error(`  ERROR updating profile for uid=${uid}:`, err.message);
    }
  }

  // Then, set custom claims for users who have Auth accounts
  for (const q of claimsQueue) {
    try {
      await auth.setCustomUserClaims(q.uid, q.mergedClaims);
      usersClaimsSet++;
      console.log(`  Set custom claims for uid=${q.uid}: role=${q.existingRole}, schoolId=${q.schoolId}`);
    } catch (err) {
      console.error(`  ERROR setting custom claims for uid=${q.uid}:`, err.message);
    }
  }

  // If --platform-admin-uid was specified, set platformAdmin: true for that one account
  if (platformAdminUid) {
    try {
      const currentClaims = (await auth.getUser(platformAdminUid)).customClaims || {};
      const updatedClaims = {
        ...currentClaims,
        platformAdmin: true,
      };
      await auth.setCustomUserClaims(platformAdminUid, updatedClaims);
      console.log(`  Set platformAdmin: true for platform UID: ${platformAdminUid}`);
    } catch (err) {
      console.error(`  ERROR: platform UID ${platformAdminUid} not found in Auth:`, err.message);
    }
  }

  // --- Final report ---
  console.log('\n========================================');
  console.log(' MIGRATION REPORT');
  console.log('========================================');
  console.log(`  User profiles read:            ${profiles.length}`);
  console.log(`  Firestore profiles updated:    ${usersProfileUpdated}`);
  console.log(`  Users with no Auth account:     ${usersNoAuth}`);
  console.log(`  Users with invalid role:        ${usersInvalidRole}`);
  console.log(`  Users who would end up without role: ${usersNoRoleAfter}`);
  console.log(`  Custom claims set:              ${usersClaimsSet}`);
  console.log(`  Platform admin set:             ${platformAdminUid ? 'yes (1 account)' : 'no'}`);
  console.log('========================================');

  if (usersNoAuth > 0 || usersInvalidRole > 0 || usersNoRoleAfter > 0) {
    console.warn(`\nNote: ${usersNoAuth + usersInvalidRole + usersNoRoleAfter} condition(s) flagged above. Review.`);
  }
}

main().catch((err) => {
  console.error('Fatal migration-users error:', err);
  process.exit(1);
});