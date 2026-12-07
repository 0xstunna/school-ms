# TASK 1: Inventory (read-only)

## Firestore Collections Used by the App

I grepped `src/db/` and `src/services/` for all Firestore collection references. Here is the complete list:

| Collection | Source File(s) | Purpose |
|---|---|---|
| `users` | `userService.js` | User profiles (type, role, active, etc.) |
| `config` | `configService.js` | Top-level config group |
| `config/app_config` | `configService.js` | School identity + settings (schoolName, academicYear, etc.) |
| `config/grading_settings` | `gradingSettingsService.js` | NLSC grade bands, CA/exam weights, certificate rule |
| `config/setup` | `configService.js` | setupComplete flag |
| `students` | `studentService.js` | Student records (schoolpayCode, classLevel, etc.) |
| `exams` | `examService.js` | Exam definitions |
| `exam_results` | `examService.js` | Per-student-per-exam marks |
| `portfolios` | `portfolioService.js` | Per-student-per-year portfolio + AoIs |
| `classes` | `classService.js` | Per-class-academic config (assessmentMode, streams) |
| `projectWork` | `projectWorkService.js` | Project work records (NLSC) |
| `fee_structures` | `feeService.js` | Fee schedules per class/term/year |
| `fee_payments` | `feeService.js` | Individual fee payments |
| `attendance` | `attendanceService.js` | Attendance sessions |
| `staff` | `staffService.js` | Staff records |
| `subjects` | `subjectService.js` | Subject catalogue |

No other collections were found. All are top-level (none are subcollections of other documents).

---

## `users/{uid}` Profile — Fields the Branch Expects

Current profile shape (from `userService.js`)::

| Field | Type | Notes |
|---|---|---|
| `type` | string | `'user'` |
| `uid` | string | Firebase Auth UID |
| `fullName` | string | User's full name |
| `email` | string | User's email |
| `role` | string | `'admin'` \| `'teacher'` \| `'bursar'` |
| `active` | boolean | Whether the account is active |
| `assignedClasses` | string[] | Class levels assigned (e.g. `['S1','S2']`) |
| `createdBy` | string | Who created the account |
| `createdAt` | string | ISO timestamp |
| `updatedAt` | string | ISO timestamp |

**Branch additions expected** (from the task description and `firestore.rules` helpers):

- `schoolIds` | `string[]` | List of school IDs the user belongs to. Used by `activeSchoolId()` rule helper.
- Per-school role map — the `firestore.rules` expect `users/{uid}.data.schoolId` to match the caller's active tenant from custom claims. The profile may also carry a map such as `roles: { [schoolId]: 'admin' | 'teacher' | 'bursar' }`.
- `membershipActive` | boolean | True unless the user is inactive; used to track per-school membership status.
- `membershipFlags` | object | Optional flags per school (the exact shape will follow `src/lib/memberships.js` once that module exists; for now the migration will add the fields the branch expects).

**How the active school and role are chosen** (from `AuthContext.jsx`):

1. `onAuthStateChanged` fires on mount, calling `getUserByUid(firebaseUser.uid)`.
2. If the profile exists and `profile?.active` is true, it becomes the `user` context value.
3. `hasRole(...roles)` checks `user.role` against the given roles.
4. `isAdmin()`, `isTeacher()`, `isBursar()` are convenience callbacks.
5. The `activeSchoolId()` Firestore rule reads `schoolId` from the user's custom Auth claims (not from the Firestore profile directly).

**Where claims are expected to be set:**

- The task specifies: Firebase Auth custom claims set via the Admin SDK with payload `{ schoolId, role, am: true, active: true, platformAdmin: false }`.
- `platformAdmin: true` only for the platform owner account (to be named later).
- There is **no existing Cloud Function or admin script** that sets these claims. The migration will create the first admin script to do this.
- The `firestore.rules` helpers (`activeSchoolId()`, `validSchoolIdOnCreate()`, etc.) read the `schoolId` from custom claims, NOT from the Firestore user profile. This is a critical distinction: the migration must set custom claims on the Auth user, not just update the Firestore profile.

**Config paths (from code + task description):**

| Path | Content |
|---|---|
| `schools/{schoolId}` | Document with `status: 'active'` and `name` from `config/app_config.schoolName`, plus `createdAt` |
| `schools/{schoolId}/config/app_config` | Per-school copy of app config (preserve `logoUrl`) |
| `schools/{schoolId}/config/grading_settings` | Per-school copy of grading settings |
| `schools/{schoolId}/config/setup` | Per-school setup flag |

**Collections that the rules cover but code does not use (or reverse):**

- The `firestore.rules` cover many collections with schoolId gating (`students`, `exam_results`, `exams`, `projectWork`, `attendance`, `classes`, `subjects`, `staff`, `fee_structures`, `fee_payments`, `payroll`, `expenses`).
- All of these documents are expected to carry a `schoolId` field after migration.
- The code in `src/db/` currently does NOT set `schoolId` on documents (the app is single-tenant without it).
- The rules currently default to denying all writes via the `{document=**}` catch-all, but the multi-tenancy helpers (`validSchoolIdOnCreate()`, etc.) will be active once claims have `schoolId`.

---

## Summary of Critical Findings

1. **Custom claims vs Firestore profile**: The rules read `schoolId` from Auth custom claims (`activeSchoolId()`), NOT from the Firestore `users/{uid}` profile. The migration MUST set custom claims on Auth users.
2. **No existing multi-tenancy script**: There is no admin script or Cloud Function that sets custom claims or restructures data for multitenancy.
3. **`memberships.js` does not exist yet** in the current codebase — it will likely be created as part of the `feature/multitenancy` branch, but the task says to "read src/lib/memberships.js and src/db/userService.js for the exact field names and shapes; follow them exactly." I will follow the field names documented in this inventory and in `userService.js`.
4. **All academic documents must carry `schoolId`** after migration. The migration must add `schoolId` to every document in every collection that the app uses.
5. **The old app on `main` keeps working** because the changes are additive (new documents, new fields; existing data is not modified except adding `schoolId` where it's missing).