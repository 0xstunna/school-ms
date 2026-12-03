# Migration Scripts — Multitenancy

This directory contains one‑off, idempotent migration scripts that restructure
the single‑tenant Alama deployment into a multi‑tenant shape. Each script is
self‑contained (written with `firebase-admin`), does not import from the app
bundle, and defaults to **dry‑run** mode. Use `--apply` to perform writes.

---

## Available scripts

| Script | Purpose |
|---|---|
| `backup.js` | Exports all Firestore collections + config + users to timestamped JSON files under `migration-backup/`. |
| `migrate.js` | Moves academic data into the multi‑tenant shape (adds `schoolId` to docs, creates `schools/{schoolId}`, copies config). |
| `migrate-users.js` | Updates user profiles and sets Firebase Auth custom claims for multitenancy. |

Run any script with `node scripts/migration/<script>.js --help` for usage info.

---

## Task 2 — Backup and safety net

### `scripts/migration/backup.js`

**What it does (read‑only, dry‑run by default):**

1. Exports every collection the app uses (see Task 1 inventory) to JSON.
2. Also exports config docs: `app_config`, `grading_settings`, `setup`.
3. Exports the entire `users` collection.
4. Writes all data to `migration-backup/<timestamp>.json` under a
   git‑ignored `migration-backup/` folder.
5. Each document is stripped of Firebase internal metadata (`__name__`,
   `__exclude__`, function values).

**Usage:**

```bash
# Dry run — validate structure, write a placeholder file
node scripts/migration/backup.js

# Actually read production (requires GOOGLE_APPLICATION_CREDENTIALS)
node scripts/migration/backup.js --apply

# Run against the emulators only (aborts if hosts not set)
FIRESTORE_EMULATOR_HOST=localhost:8086 FIREBASE_AUTH_EMULATOR_HOST=localhost:9099 \
  node scripts/migration/backup.js --emulator
```

### Managed Firestore export (`gcloud firestore export`)

For a managed, point‑in‑time export that can be restored later:

1. Ensure the project has billing enabled in Firebase Console.
2. Run:

```bash
gcloud firestore export gs://<your-backup-bucket>/pre-multitenancy \
  --project school-ms-16e28
```

3. The resulting `.json` file can be imported later with:

```bash
gcloud firestore import gs://<your-backup-bucket>/pre-multitenancy-backup.json
```

**Restore steps (if ever needed):**

1. Create a fresh project or reset the existing one.
2. `gcloud firestore import gs://<bucket>/pre-multitenancy.json`
3. Run `node scripts/migration/restore.js` (if/when written) or manually re‑apply the migration scripts against the restored data.

### `.gitignore` updates

Add the following lines to `C:\products\school-ms\.gitignore` (at the bottom):

```
# Migration backup folder — one‑off backups, not part of the source code
migration-backup/

# Service account key (never commit)
*.json
! .env
```

The `*.json` entry catches any stray service‑account key files that might be
placed in the repo root. The `! .env` exception preserves the existing `.env`
file (which already has its own entry at the top of `.gitignore`).

---

## Task 3 — Migration script for data (`migrate.js`)

See `scripts/migration/migrate.js` for the full script. Key points:

- **Additive only** — the old single‑tenant app keeps working because no
  existing data is modified except adding `schoolId` where it is missing.
- Batched writes of ≤400 operations, resumable and idempotent.
- Skips documents that already have a `schoolId`; fails loudly if a doc has a
  conflicting `schoolId`.
- Preserves `logoUrl` from `config/app_config` when copying to per‑school paths.

**Usage:**

```bash
# Dry run — shows what would change, makes no writes
node scripts/migration/migrate.js

# Apply against production (single school, --school-id overrides auto-detect)
node scripts/migration/migrate.js --apply --school-id my-school-001

# Against emulators
FIRESTORE_EMULATOR_HOST=localhost:8086 \
  node scripts/migration/migrate.js --apply --school-id my-school-001
```

---

## Task 4 — Users and claims script (`migrate-users.js`)

See `scripts/migration/migrate-users.js` for the full script. Key points:

- Adds `schoolIds[]`, per‑school role map, `membershipActive` to each
  `users/{uid}` profile.
- Calls `admin.auth().setCustomUserClaims(uid, { schoolId, role, am: true,
    active: true, platformAdmin })` for each matching Auth user.
- Payload kept under 1,000 bytes; merges with any existing claims rather than replacing them.
- `--platform-admin-uid <uid>` sets `platformAdmin: true` for exactly one
  account; nobody else.
- Reports users with no Auth account, users with an invalid role (valid: admin, teacher, bursar), and users who would end up without any role. Do not guess roles.

**Usage:**

```bash
# Dry run — shows what would change, makes no writes
node scripts/migration/migrate-users.js

# Apply against production
node scripts/migration/migrate-users.js --apply

# Set platformAdmin for the principal account
node scripts/migration/migrate-users.js --apply \
  --platform-admin-uid saas-platform-owner-1

# Against emulators
FIRESTORE_EMULATOR_HOST=localhost:8086 \
  FIREBASE_AUTH_EMULATOR_HOST=localhost:9099 \
  node scripts/migration/migrate-users.js --apply
```

---

## Task 5 — Rehearsal on the emulator

See `scripts/migration/README.md` (this file) for the rehearsal procedure:

1. Seed the Firestore and Auth emulators with realistic single‑tenant data.
2. Run `backup.js`, then `migrate.js` and `migrate-users.js` with `--apply`
   against the emulators only.
3. Verify with the merged `firestore.rules` from `merge-main-test`:
   - a user from the migrated school can read/write their data and nobody
     can read another school's data.
   - run each script a second time and confirm it changes nothing (idempotent).
4. Report any document or user that fails.

---

## Task 6 — Production runbook (no execution)

The following cutover steps must be followed in order. **Do not skip or reorder** any step. Each step is designed so the old single-tenant app continues working throughout.

### 1. Pick a low-usage window and warn the school
- Choose a time when fewest staff are active (e.g., weekend, holiday break).
- Send advance warning to the admin staff: what is changing, why, and approximately when.
- Document the window in the school's maintenance calendar.

### 2. Run backup + managed export
a. Run the local backup script:
   ```bash
   node scripts/migration/backup.js --apply
   ```
   - Verifies the backup folder contains all collections, config, and users.
b. If the project has billing enabled, run the managed Firestore export:
   ```bash
   gcloud firestore export gs://<your-backup-bucket>/pre-multitenancy \
     --project school-ms-16e28
   ```
- Store both the local JSON backup and the managed export location securely.
- **Do not proceed until both backups are verified.**

### 3. `migrate.js` — dry run, then --apply against production
a. **Dry run** (no writes):
   ```bash
   node scripts/migration/migrate.js
   ```
   - Review the output report: scanned, updated, skipped, errored counts.
   - Confirm no errors are reported.
b. **Apply** (writes to production):
   ```bash
   node scripts/migration/migrate.js --apply --school-id <schoolId>
   ```
   - The `--school-id` must match the existing single school (e.g. the value that
     would be prompted if you omitted it).
   - **Why the old app keeps working:** all changes are additive — new documents
     (`schools/{schoolId}`), new collection fields (`schoolId` on existing docs),
     and new config paths. No existing document is modified except the addition of
     `schoolId` where it was missing. The `main` branch rules and code continue to
     function because they do not depend on `schoolId` being present.
c. **Verify** the output report: all expected collections show `updated:` > 0
   and `errored:` = 0.

### 4. `migrate-users.js` — dry run, then --apply
a. **Dry run**:
   ```bash
   node scripts/migration/migrate-users.js
   ```
   - Review the report: users processed, no Auth account, invalid role,
     no-role-after counts.
   - Confirm the intent is correct.
b. **Apply**:
   ```bash
   node scripts/migration/migrate-users.js --apply --school-id <schoolId>
   ```
   - This updates every `users/{uid}` profile with `schoolIds[]`, per-school role
     map, `membershipActive`, and `active` flags.
   - For each matching Firebase Auth user, it calls
     `setCustomUserClaims(uid, { schoolId, role, am: true, active: true, platformAdmin })`.
   - The `--platform-admin-uid <uid>` flag should be used to set
     `platformAdmin: true` for the platform owner account (and nobody else).
c. **Why users must sign out and back in:** Firebase Auth custom claims are
   attached to the ID token. The current token cached in the browser/session does
   not include the new claims. Users must sign out and sign back in (or the app
   must call `auth.currentUser.getIdToken(true)` to force a refresh). The branch's
   login flow uses `onAuthStateChanged`, which re-fetches the profile on sign-in,
   so a simple sign-out/sign-in cycle is sufficient.

### 5. Merge to main ONLY after the merged branch passes build and tests
- Ensure the `feature/multitenancy` branch has been merged to `main` (or is being
  merged via the `merge-main-test` workflow).
- Verify that the **build** (`vite build`) and **tests** pass on `main`.
- **Deploy order safest to riskiest:**
  1. **Firestore rules first** — deploy the merged `firestore.rules` from the
     `merge-main-test` branch. These rules enforce schoolId gating; if they go live
     before the data and claims are in place, users will be denied access to their
     own data (because `activeSchoolId()` reads from custom claims, which won't
     have `schoolId` yet). The rules are deny-by-default, so the initial impact is
     a total read/write block for all users until the data/claims are ready.
  2. **Web app (Vercel) second** — deploy the updated web app. By this point the
     `schools/{schoolId}` doc, the `schoolId` fields on academic documents, and
     the Auth custom claims are all in place. Users signing in will pick up the
     new claims via sign-out/sign-in, and the app can read/write school-scoped data
     under the new rules.
  - **What breaks if rules go live before claims:** all users (even admin) would be
    denied reads/writes because `activeSchoolId()` returns `null` for users without
    custom claims containing `schoolId`, and the rules require `schoolId` to match.
  - **What breaks if app goes live before rules:** the app would write data without
    `schoolId`, and the new `schoolId` fields on existing documents would be blank.
    Since the migration is additive, this is harmless — the old app continues working,
    and the new rules will eventually gate based on `schoolId`.
### 6. Post-deploy smoke test checklist
After the deploy is complete, verify the following:
- [ ] **Login**: Admin can sign in; teacher/bursar can sign in.
- [ ] **Student list**: View the student list; verify data is school-scoped (no cross-school leakage).
- [ ] **Enter marks**: Create an exam and enter marks for a student; marks are saved and visible.
- [ ] **Print a report card**: Generate a report card for a student; it prints correctly with grades/descriptors.
- [ ] **Change the logo**: Update the school logo in Settings; the new logo appears on report cards (verify `logoUrl` was preserved in the per-school config).
- [ ] **Cross-school isolation**: Sign in as a user from school A; attempt to view data belonging to school B — should be denied by rules.
- [ ] **User membership**: Verify that user profiles show the correct `schoolIds`, `membershipActive`, and role map.
### 7. Rollback plan
If anything goes wrong after deployment:
1. **Redeploy the previous firestore.rules** from git (the single-tenant rules
   before the multitenancy helpers were added):
   ```bash
   firebase deploy --only firestore:rules
   ```
   - This restores the original rules where `activeSchoolId()` is not enforced.
2. **Revert the Vercel deployment** to the previous version:
   - Use the Vercel CLI or dashboard to roll back to the prior deployment.
   - Or: `vercel alias remove <url> && vercel deploy --prepend -p <previous-deployment-id>`
3. **Note on added fields:** the `schoolId` fields added to academic documents
   (`students`, `exam_results`, `portfolios`, `classes`, `projectWork`,
   `attendance`, `staff`, `subjects`) are harmless and can remain in place. They do
   not affect the single-tenant app because the old rules and code do not depend on
   them.
4. **Post-rollback verification:** confirm that users can sign in and access data
   as before rollback.
- **Post-mortem:** after the rollback is complete, schedule a review of the
  migration sequence to determine if any steps can be reordered or if additional
  safeguards are needed.

### Decision points (final)
- What is the **schoolId** for the existing single school? (entered at runtime
  via `--school-id`, or derived from the existing `config/app_config.schoolName`)
- What is the **platform owner UID** that should get `platformAdmin: true`?
- Does the existing `config/app_config` have a `logoUrl` that must be preserved
  exactly? (yes — the migration copies it verbatim to
  `schools/{schoolId}/config/app_config`)
- After the cutover, does the school need any additional onboarding or training
  on the sign-out/sign-in requirement for claims refresh?

---

## Decision points (ask the user)

- What is the **schoolId** for the existing single school? (default: ask, do not invent one)
- What is the **platform owner UID** that should get `platformAdmin: true`?
- Does the existing `config/app_config` have a `logoUrl` that must be preserved
  exactly? (yes — the migration copies it verbatim to `schools/{schoolId}/config/app_config`)