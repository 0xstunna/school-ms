# Technical Gaps

## Tenant Isolation

- The two-school emulator suite could not download its emulator JAR in this environment due to a 403 DNS policy restriction.
- Several academic services still need every read/write path audited against `schoolId`.
- Legacy top-level configuration documents must not be used as tenant fallbacks.

## Deployment

- Vercel configuration only rewrites paths to the SPA; no serverless adapter is verified for `/api`.
- Firebase Admin credentials must remain server-only.

## Offline

- PWA manifest and service worker are not present.
- IndexedDB isolation behavior needs browser-level verification.
- Conflict detection and sync visibility are not implemented.

## Product Workstreams

Learner intelligence, inclusive education, impact analytics, and low-connectivity enhancements remain pending.
