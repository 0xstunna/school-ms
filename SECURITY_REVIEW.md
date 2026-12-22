# Security Review

## Tenant Isolation Remediation

- Active tenant identity is now intended to come from `request.auth.token.schoolId`, not a client-supplied document field.
- Student, exam, exam-result, project work, attendance, class, subject, staff, fee, payroll, and expense document reads use the document-ownership helper.
- Per-school `schools/{schoolId}/config/{doc}` paths are now explicitly matched.
- Cross-school writes require the incoming and existing `schoolId` to match the active tenant.
- User reads are restricted to the caller, same-school staff, or platform administrators.
- Cold boot no longer exposes or reads top-level setup/config state before authentication.
- Onboarding creates setup and app configuration beneath `schools/{schoolId}/config`.
- Vercel `/api/*` requests are handled by a server-only Express adapter; Firebase Admin credentials must not be exposed as `VITE_*` variables.
- Learner Insights reads only the active school's students and exam results and does not invent risk labels or thresholds.

## Outstanding Verification

- Run `firestoreRules.tenant.test.js` against the emulator with a downloadable emulator JAR.
- Verify the rules on a published Firebase project without granting production write access.
- Review remaining service methods for every frontend-supplied tenant identifier.
- Confirm that platform-administrator access remains least-privilege and does not bypass school memberships unless explicitly required.
 - Publish the CI workflow and confirm emulator security suites pass on GitHub-hosted runners.

## Current Limitation

Static rule checks and a successful build do not prove live tenant isolation. Emulator evidence is required before production deployment.
