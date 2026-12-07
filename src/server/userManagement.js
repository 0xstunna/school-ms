/**
 * SERVER-ONLY — School-scoped user management.
 *
 * All authorization is based on a verified Firebase ID token plus the
 * caller's current Firestore profile. The active school is never accepted
 * from the client.
 */

import { getAdminAuth, getAdminDb } from './admin.js';

const USERS = 'users';
const SCHOOLS = 'schools';
const ALLOWED_ROLES = new Set(['admin', 'teacher', 'bursar']);

function fail(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function roleFor(profile, schoolId) {
  const schoolRoles = profile.roles?.[schoolId];
  if (Array.isArray(schoolRoles) && schoolRoles.length) return schoolRoles[0];
  return profile.schoolId === schoolId ? (profile.role || 'teacher') : 'teacher';
}

function belongsToSchool(profile, schoolId) {
  return (profile.schoolIds || []).includes(schoolId) ||
    profile.schoolId === schoolId;
}

function membershipIsActive(profile, schoolId) {
  return profile.active !== false &&
    profile.membershipActive?.[schoolId] !== false;
}

function claimsForProfile(profile, schoolId) {
  return {
    schoolId,
    role: roleFor(profile, schoolId),
    am: membershipIsActive(profile, schoolId),
    active: profile.active !== false,
    platformAdmin: profile.platformAdmin === true,
  };
}

/**
 * Best-effort restoration of the profile fields written by an update. The
 * Firestore profile remains the authoritative membership/role record.
 */
async function restoreProfileFields(userRef, previous, updates) {
  const restore = {};
  for (const key of Object.keys(updates)) {
    if (key === 'updatedAt') continue;
    if (previous[key] !== undefined) restore[key] = previous[key];
  }
  restore.updatedAt = previous.updatedAt !== undefined
    ? previous.updatedAt
    : new Date().toISOString();
  await userRef.update(restore);
}

/**
 * When custom-claims synchronization fails, the profile write must not be
 * reported as a success. Restore the previous profile fields and claims on a
 * best-effort basis, and optionally revoke refresh tokens. Any action that
 * fails is reported separately on the returned error.
 */
async function rollbackClaimsSyncFailure({
  auth,
  userRef,
  targetUid,
  schoolId,
  previousProfile,
  profileUpdates,
  cause,
}) {
  let profileError = null;
  try {
    await restoreProfileFields(userRef, previousProfile, profileUpdates);
  } catch (e) {
    profileError = e;
  }

  let claimsError = null;
  try {
    await auth.setCustomUserClaims(
      targetUid,
      claimsForProfile(previousProfile, schoolId),
    );
  } catch (e) {
    claimsError = e;
  }

  let revokeError = null;
  if (typeof auth.revokeRefreshTokens === 'function') {
    try {
      await auth.revokeRefreshTokens(targetUid);
    } catch (e) {
      revokeError = e;
    }
  }

  let message =
    'The profile change was written but active-school claims could not be ' +
    'synchronized, so the change was not completed. The original ' +
    'authentication error was: ' + cause.message + '. ' +
    'Previously issued ID tokens may remain valid until they expire.';
  if (profileError) {
    message += ' Profile rollback failed: ' + profileError.message + '.';
  }
  if (claimsError) {
    message += ' Claim rollback failed: ' + claimsError.message + '.';
  }
  if (revokeError) {
    message += ' Refresh-token revocation failed: ' + revokeError.message + '.';
  }

  const error = new Error(message);
  error.cause = cause;
  if (profileError) error.profileRollbackError = profileError;
  if (claimsError) error.claimsRollbackError = claimsError;
  if (revokeError) error.revokeError = revokeError;
  return error;
}

async function getAuthorizedAdmin(idToken, deps = {}) {
  if (!idToken) fail('Authentication is required.', 401);

  const auth = deps.auth || getAdminAuth();
  const db = deps.db || getAdminDb();

  let decoded;
  try {
    decoded = await auth.verifyIdToken(idToken);
  } catch {
    fail('Invalid or expired ID token.', 401);
  }

  const schoolId = decoded.schoolId;
  if (!decoded.uid || !schoolId) {
    fail('Your account has no active school.', 403);
  }

  const callerSnap = await db.collection(USERS).doc(decoded.uid).get();
  if (!callerSnap.exists) fail('User profile not found.', 403);

   const caller = callerSnap.data();

  // The token must refer to the profile's current active school.
  // Membership in another school does not authorize actions in that school.
  if (caller.schoolId !== schoolId) {
    fail('Your active school has changed. Refresh your session and try again.', 403);
  }

  if (!belongsToSchool(caller, schoolId) ||
      !membershipIsActive(caller, schoolId)) {
    fail('Your membership in this school is inactive.', 403);
  }

  // Check the live profile, not just potentially stale token claims.
  if (roleFor(caller, schoolId) !== 'admin') {
    fail('School administrator access required.', 403);
  }

  const schoolSnap = await db.collection(SCHOOLS).doc(schoolId).get();
  if (!schoolSnap.exists || schoolSnap.data()?.status !== 'active') {
  fail('This school is not active.', 403);
  }

  return { auth, db, uid: decoded.uid, schoolId, caller };
}

async function schoolUserSnapshots(db, schoolId) {
  const users = db.collection(USERS);
  const [modern, legacy] = await Promise.all([
    users.where('schoolIds', 'array-contains', schoolId).get(),
    users.where('schoolId', '==', schoolId).get(),
  ]);

  const unique = new Map();
  for (const snap of [...modern.docs, ...legacy.docs]) {
    unique.set(snap.id, snap);
  }
  return [...unique.values()];
}

/**
 * Atomically updates a school user's membership or role while protecting
 * the school's last active administrator.
 *
 * All operations that can remove an active administrator must use this
 * helper so they serialize through the same school-specific lock.
 */
async function updateSchoolUserWithAdminGuard(
  db,
  schoolId,
  targetUid,
  buildUpdates,
) {
  return db.runTransaction(async (transaction) => {
    const users = db.collection(USERS);
    const userRef = users.doc(targetUid);

    // Shared by all administrator-removal operations for this school.
    const lockRef = db
      .collection(SCHOOLS)
      .doc(schoolId)
      .collection('_internal')
      .doc('userManagementLock');

    // Complete all reads before performing transaction writes.
    const lockSnap = await transaction.get(lockRef);
    const targetSnap = await transaction.get(userRef);

    if (!targetSnap.exists) fail('User not found.', 404);

    const target = targetSnap.data();

    if (!belongsToSchool(target, schoolId)) {
      fail('That user does not belong to your school.', 404);
    }

    const modernSnap = await transaction.get(
      users.where('schoolIds', 'array-contains', schoolId),
    );
    const legacySnap = await transaction.get(
      users.where('schoolId', '==', schoolId),
    );

    // Recheck the current target state, not the earlier non-transactional read.
    if (
      membershipIsActive(target, schoolId) &&
      roleFor(target, schoolId) === 'admin'
    ) {
      const otherUsers = new Map();

      for (const snap of [...modernSnap.docs, ...legacySnap.docs]) {
        if (snap.id !== targetUid) otherUsers.set(snap.id, snap);
      }

      const anotherActiveAdminExists = [...otherUsers.values()].some((snap) => {
        const profile = snap.data();
        return membershipIsActive(profile, schoolId) &&
          roleFor(profile, schoolId) === 'admin';
      });

      if (!anotherActiveAdminExists) {
        fail(
          'You cannot remove or deactivate the last active school administrator.',
          409,
        );
      }
    }

    const updates = buildUpdates(target);

    const currentRevision = Number(lockSnap.data()?.revision || 0);

    transaction.set(lockRef, {
      revision: currentRevision + 1,
      updatedAt: new Date().toISOString(),
    });

    transaction.update(userRef, updates);

    return {
      previous: target,
      updated: { ...target, ...updates },
      updates,
    };
  });
}

function publicUser(snap, schoolId) {
  const profile = snap.data();
  return {
    id: snap.id,
    uid: profile.uid || snap.id,
    fullName: profile.fullName || '',
    email: profile.email || '',
    role: roleFor(profile, schoolId),
    active: membershipIsActive(profile, schoolId),
    assignedClasses: profile.assignedClasses || [],
    createdAt: profile.createdAt || null,
  };
}

function validateRole(role) {
  if (!ALLOWED_ROLES.has(role)) {
    fail('Role must be admin, teacher, or bursar.');
  }
}

export async function listSchoolUsers(idToken, deps = {}) {
  const { db, schoolId } = await getAuthorizedAdmin(idToken, deps);
  const snapshots = await schoolUserSnapshots(db, schoolId);
  return snapshots
    .map((snap) => publicUser(snap, schoolId))
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}


export async function createSchoolUser(idToken, input = {}, deps = {}) {
  const { auth, db, uid: callerUid, schoolId } =
    await getAuthorizedAdmin(idToken, deps);

  const fullName = String(input.fullName || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const password = String(input.password || '');
  const role = input.role || 'teacher';

  if (fullName.length < 2) fail('Full name must contain at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('A valid email is required.');
  if (password.length < 8) fail('Password must be at least 8 characters.');
  validateRole(role);

  try {
    await auth.getUserByEmail(email);
    fail('An account with this email already exists. Use the existing-account membership process instead.', 409);
  } catch (error) {
    if (error.status) throw error;
    if (error.code !== 'auth/user-not-found') throw error;
  }

  const now = new Date().toISOString();
  const assignedClasses = Array.isArray(input.assignedClasses)
    ? input.assignedClasses.filter((value) => typeof value === 'string')
    : [];

  let created;
  let profileWritten = false;

  try {
    created = await auth.createUser({
      email,
      password,
      displayName: fullName,
      emailVerified: false,
    });

    const profile = {
      type: 'user',
      uid: created.uid,
      fullName,
      email,
      role,
      schoolId,
      schoolIds: [schoolId],
      roles: { [schoolId]: [role] },
      membershipActive: { [schoolId]: true },
      active: true,
      platformAdmin: false,
      assignedClasses,
      createdBy: callerUid,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection(USERS).doc(created.uid).set(profile);
    profileWritten = true;

    await auth.setCustomUserClaims(created.uid, {
      schoolId,
      role,
      am: true,
      active: true,
      platformAdmin: false,
    });

    return publicUser({
      id: created.uid,
      data: () => profile,
    }, schoolId);
  } catch (error) {
    if (created?.uid) {
      if (profileWritten) {
        try {
          await db.collection(USERS).doc(created.uid).delete();
        } catch {
          // Preserve the original failure; cleanup can be retried operationally.
        }
      }

      try {
        await auth.deleteUser(created.uid);
      } catch {
        // Preserve the original failure; cleanup can be retried operationally.
      }
    }

    throw error;
  }
}



export async function updateSchoolUser(idToken, targetUid, input = {}, deps = {}) {
  const { auth, db, schoolId } = await getAuthorizedAdmin(idToken, deps);
  if (!targetUid || typeof targetUid !== 'string') fail('A target user ID is required.');

  const updates = {};
  if (input.fullName !== undefined) {
    const fullName = String(input.fullName).trim();
    if (fullName.length < 2) fail('Full name must contain at least 2 characters.');
    updates.fullName = fullName;
  }
  if (input.email !== undefined) {
    const email = String(input.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('A valid email is required.');
    updates.email = email;
  }
  if (input.role !== undefined) {
  validateRole(input.role);
  updates.role = input.role;
  }

  if (!Object.keys(updates).length) fail('No supported profile changes were supplied.');

  const userRef = db.collection(USERS).doc(targetUid);
  const targetSnap = await userRef.get();
  if (!targetSnap.exists) fail('User not found.', 404);
  const target = targetSnap.data();

  if (!belongsToSchool(target, schoolId)) {
    fail('That user does not belong to your school.', 404);
  }

  // An unchanged email is not a change. Ignoring it keeps unrelated edits
  // working for users who belong to more than one school.
  if (updates.email !== undefined &&
      updates.email === String(target.email || '').trim().toLowerCase()) {
    delete updates.email;
    if (!Object.keys(updates).length) return publicUser(targetSnap, schoolId);
  }

  // A school administrator may only change the global Firebase Auth email of
  // a user whose sole school membership is this administrator's active school.
  // Changing it for a multi-school user would affect another tenant's account.
  if (updates.email !== undefined) {
    const memberships = new Set(
      (Array.isArray(target.schoolIds) ? target.schoolIds : [])
        .filter((id) => typeof id === 'string' && id),
    );
    if (target.schoolId) memberships.add(target.schoolId);
    if (memberships.size !== 1 || !memberships.has(schoolId)) {
      fail(
        'Email addresses cannot be changed for users who belong to multiple ' +
        'schools.',
        403,
      );
    }
  }

  let previousAuthUser;
  if (updates.email) {
    try {
      previousAuthUser = await auth.getUser(targetUid);
      const emailOwner = await auth.getUserByEmail(updates.email);
      if (emailOwner.uid !== targetUid) fail('That email is already in use.', 409);
    } catch (error) {
      if (error.status) throw error;
      if (error.code !== 'auth/user-not-found') throw error;
    }
  }

  let previousProfile;
  let updatedProfile;
  let profileUpdates;

  try {
    if (updates.email) {
      await auth.updateUser(targetUid, { email: updates.email });
    }

    const buildProfileUpdates = (currentTarget) => {
      const currentRole = roleFor(currentTarget, schoolId);
      const nextRole = updates.role || currentRole;
      const roles = { ...(currentTarget.roles || {}) };
      roles[schoolId] = [nextRole];

      const profileUpdates = {
        roles,
        updatedAt: new Date().toISOString(),
      };

      if (updates.fullName !== undefined) {
        profileUpdates.fullName = updates.fullName;
      }
      if (updates.email !== undefined) {
        profileUpdates.email = updates.email;
      }

      // Keep the legacy role in sync for the active school.
      if (currentTarget.schoolId === schoolId) {
        profileUpdates.role = nextRole;
      }

      return profileUpdates;
    };

    if (updates.role !== undefined) {
      // All role changes use the same transaction lock. The helper rechecks
      // whether the target is currently the last active administrator.
      const result = await updateSchoolUserWithAdminGuard(
        db,
        schoolId,
        targetUid,
        buildProfileUpdates,
      );
      previousProfile = result.previous;
      updatedProfile = result.updated;
      profileUpdates = result.updates;
    } else {
      previousProfile = target;
      profileUpdates = buildProfileUpdates(target);
      await userRef.update(profileUpdates);
      updatedProfile = { ...target, ...profileUpdates };
    }

    if (updatedProfile.schoolId === schoolId) {
      try {
        await auth.setCustomUserClaims(
          targetUid,
          claimsForProfile(updatedProfile, schoolId),
        );
      } catch (claimsError) {
        // The profile write already happened. Do not report success: restore
        // the profile and claims (best effort) and surface the failure.
        throw await rollbackClaimsSyncFailure({
          auth,
          userRef,
          targetUid,
          schoolId,
          previousProfile,
          profileUpdates,
          cause: claimsError,
        });
      }
    }
  } catch (error) {
    if (updates.email && previousAuthUser?.email) {
      try {
        await auth.updateUser(targetUid, { email: previousAuthUser.email });
      } catch {
        // Preserve original failure.
      }
    }
    throw error;
  }

  const refreshed = await userRef.get();
  return publicUser(refreshed, schoolId);
}


export async function setSchoolUserActive(idToken, targetUid, active, deps = {}) {
  const { auth, db, schoolId } = await getAuthorizedAdmin(idToken, deps);
  if (typeof active !== 'boolean') fail('active must be true or false.');
  if (!targetUid || typeof targetUid !== 'string') fail('A target user ID is required.');

  const userRef = db.collection(USERS).doc(targetUid);
  const targetSnap = await userRef.get();
  if (!targetSnap.exists) fail('User not found.', 404);

  const target = targetSnap.data();
  if (!belongsToSchool(target, schoolId)) {
    fail('That user does not belong to your school.', 404);
  }

  let previousProfile;
  let updatedProfile;
  let profileUpdates;

  if (!active && membershipIsActive(target, schoolId) &&
      roleFor(target, schoolId) === 'admin') {
    // The transaction rechecks the current role and membership before
    // allowing this administrator to be deactivated.
    const result = await updateSchoolUserWithAdminGuard(
      db,
      schoolId,
      targetUid,
      (currentTarget) => ({
        membershipActive: {
          ...(currentTarget.membershipActive || {}),
          [schoolId]: false,
        },
        updatedAt: new Date().toISOString(),
      }),
    );
    previousProfile = result.previous;
    updatedProfile = result.updated;
    profileUpdates = result.updates;
  } else {
    const membershipActive = {
      ...(target.membershipActive || {}),
      [schoolId]: active,
    };

    profileUpdates = {
      membershipActive,
      updatedAt: new Date().toISOString(),
    };
    await userRef.update(profileUpdates);

    previousProfile = target;
    updatedProfile = { ...target, membershipActive };
  }

  if (updatedProfile.schoolId === schoolId) {
    try {
      await auth.setCustomUserClaims(
        targetUid,
        claimsForProfile(updatedProfile, schoolId),
      );
    } catch (claimsError) {
      // The profile write already happened. Do not report success: restore
      // the profile and claims (best effort) and surface the failure.
      throw await rollbackClaimsSyncFailure({
        auth,
        userRef,
        targetUid,
        schoolId,
        previousProfile,
        profileUpdates,
        cause: claimsError,
      });
    }
  }

  const refreshed = await userRef.get();
  return publicUser(refreshed, schoolId);
}

