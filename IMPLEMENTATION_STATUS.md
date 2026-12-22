# Implementation Status

## Priority 0: Production Reliability

| Workstream | Status |
|---|---|
| Firestore tenant isolation | Implemented; emulator verification blocked by DNS download restriction |
| Custom claims and membership validation | Implemented in rules; end-to-end emulator verification pending |
| School configuration security rules | Implemented in source rules; emulator verification pending |
| Firestore persistence lifecycle | Existing strict reset logic retained; end-to-end browser verification pending |
| School onboarding consistency | Implemented and unit-tested; cold boot now opens Login and onboarding is explicit |
| Vercel API routing | Implemented and locally smoke-tested; actual Vercel deployment still required |
| Project Work route compatibility | Implemented and regression-tested |
| Automated security and regression testing | CI workflow and complete unit suite implemented; emulator runner configured and blocked locally by DNS 403 |
| Learner Intelligence foundation | Implemented and unit-tested; tenant-scoped longitudinal subject performance and missing-assessment views without support labels |

## Next Workstream

The next task after Vercel routing is Project Work route compatibility.
