# Data Governance

## Current Scope

The existing application stores student, guardian, academic, attendance, staffing, and finance records in Firestore.

## Tenant and Consent Controls

Tenant identity must be derived server-side from the authenticated user's active-school claims and live membership. Sensitive learner inclusion fields, when implemented, require:

- Optional collection only.
- Explicit lawful-basis and consent metadata.
- Restriction to authorized staff.
- Data minimization.
- Export and deletion/revocation workflows.
- Aggregation before platform-level analytics.

## Current Recommendation

Do not add disability, displacement, or accommodation fields until the governing role, consent, retention, and access model is implemented and reviewed.
