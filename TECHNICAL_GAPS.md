# Technical Gaps

## Tenant Isolation

- The two-school emulator suite could not download its emulator JAR in this environment due to a 403 DNS policy restriction.
- Several academic services still need every read/write path audited against `schoolId`.
- Legacy top-level configuration documents must not be used as tenant fallbacks.

## Onboarding and Configuration

- Cold boot no longer consults a global setup flag.
- Setup status and app configuration require an explicit `schoolId`.
- Login includes an explicit "Create a school" action.

## Project Work Routing

- The `/project-work` route now uses React Router v6 `element` routing.
- The route retains NLSC feature gating and admin/teacher role protection.

## Deployment

- Vercel `/api/*` routing and a serverless Express adapter are now configured.
- The deployed Vercel environment still requires Firebase Admin credentials and an actual deployment smoke test.

## Automated Testing

- `npm run test:unit` executes all self-contained unit and security suites.
- `.github/workflows/ci.yml` runs unit/build jobs and a separate emulator security job.
- The local emulator download was blocked by a 403 DNS policy; GitHub-hosted runner verification remains required.
- Firebase Admin credentials must remain server-only.

## Offline

- PWA manifest and service worker are not present.
- IndexedDB isolation behavior needs browser-level verification.
- Conflict detection and sync visibility are not implemented.

## Product Workstreams

Learner intelligence, inclusive education, impact analytics, and low-connectivity enhancements remain pending.
