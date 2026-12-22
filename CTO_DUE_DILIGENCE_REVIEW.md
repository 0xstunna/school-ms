# Alama — CTO Due-Diligence Review


**Verdict: Fit with work** — Alama is a functional school management system with a working product and clear administrative value, but it is not a strong fit for the fellowship without additive changes. It leans heavily toward school back-office administration rather than teaching-and-learning improvement, and lacks the inclusion and low-connectivity features reviewers would expect.

---
## 1. Product Reality Check — Feature Inventory

| Category | Modules & Features | Production-Ready | Notes |
|---|---|---|---|
| **Auth & Onboarding** | Firebase email/password, Setup Wizard, first-admin creation, user accounts (create/edit), password changes | ✅ | Multi-tenancy not yet claims-configured (custom claims not set) |
| **Student Management** | Student roster, SchoolPay import (CSV/Excel), search/filter by name/Code/class/stream/status, gender (M/F), guardian info, referenceId, curriculum (optional) | ✅ | SchoolPay Code = Firestore doc ID; students marked inactive, never deleted |
| **Class & Academic Config** | Class levels S1–S6, streams A–E, assessment mode per class (LEGACY vs NLSC), streams per class | ✅ | Assessment mode determines grading formula; NLSC fallback based on year level |
| **Subject Catalogue** | Admin creates subjects with level (UCE/UACE), category (compulsory/optional/principal/subsidiary), applicable classes, outOf, papers (UACE only) | ✅ | Catalogue ships empty; admin must populate |
| **Exams & Results** | Create exams (name, type, date, class, stream, subject, outOf); enter marks per student; blank marks ≠ absent; bulk save; grades computed via `getGrade()` | ✅ | Results gated behind portfolio existance (NLSC); grade bands have "VERIFY WITH UNEB" notes |
| **Project Work (NLSC)** | Record project work (title, subject/area, achievement level A–E, assessor, notes); shown on report cards; identifier computation from AoI scores | ✅ | AoI (Areas of Interest) gated behind portfolio creation |
| **Report Cards & Broadsheets** | Per-student report card; class broadsheet (landscape, multi-page); NLSC final = CA×20% + Exam×80%; certificate eligibility (subjects at D or above) | ✅ | Export includes grading settings for reproducibility |
| **Attendance** | Attendance sessions per date/classStream; record present/absent/late per student; today stats | ✅ | SchoolId gated; legacy session IDs supported |
| **Staff Management** | Create staff (teacher/bursar/principal), assign position/department, salary, join date, userId link | ✅ | Hidden behind `fees` feature flag in nav; bursar-role visible when finance enabled |
| **Finance (Fees/Payroll/Expenses)** | Fee structures per class/term/year; record fee payments with receipt numbers; get student balance; payroll entries with net salary; expense tracking with categories | ⚠️ | Behind feature flags (`fees`, `payroll`, `expenses` all `false` by default); nav items hidden when off |
| **Data Export/Backup** | JSON export of students, exams, exam_results, projectWork, classes, config/app_config, config/grading_settings; logo base64 included | ✅ | User accounts/auth data excluded |
| **Offline-First** | Firebase persistentLocalCache with `persistentSingleTabManager`; `resetPersistence()` on school switch; IndexedDB cache cleared between schools | ✅ | Offline reads bypass security rules — termination+clear required on switch |
| **Blockchain Verification** | Academic report registry contract (Solidity); report fingerprinting (keccak256); verification codes (ALM-XXXXXXXXXXXX); public verification API; QR code generation; Firestore metadata scoped to schoolId | 🟡 | Not deployed; deployment TODO list of 10+ items; PII not stored on-chain |
| **Multi-tenancy** | Planned: per-school `schools/{schoolId}` doc, `config/` moved per-school, `schoolId` on every academic doc, custom claims with `schoolId` | ❌ | Not implemented in production code; migration script exists (`migrateToMultiTenant.js`) but not executed |

**Technical Stack:** Vite + React 18, Firebase Auth + Firestore with persistent offline cache, Tailwind CSS, lucide-react icons, Node.js Admin SDK for migration, Hardhat/Solidity for blockchain verification. Deployable to Vercel (vercel.json present) or Firebase Hosting.

**Data Model Summary:** 25 top-level Firestore collections (`users`, `config`, `config/app_config`, `config/grading_settings`, `config/setup`, `students`, `exams`, `exam_results`, `portfolios`, `classes`, `projectWork`, `fee_structures`, `fee_payments`, `attendance`, `staff`, `subjects`). All academic documents expected to carry `schoolId` after migration; none currently do in the pre-migration code.

---

## 2. Eligibility Gate

| Criterion | Verdict | Evidence | Founder must supply |
|---|---|---|---|
| **Locally founded and led, operating in Uganda** | **Unknown** | Repo has no explicit "founded in Uganda" marker; UI uses Swahili ("Alama" = sign/mark in Swahili) and `en-UG` locale in Topbar date formatting; Firebase config not visible; need founder declaration | Confirmation of Uganda incorporation/registration, founder/names, location of development team |
| **Digital solutions that improve teaching and learning** | **Partially met** | ✅ Exists: exams, marks entry, project work, report cards, NLSC grading, identifier computation. ✅ Absent: no lesson-delivery, no interactive content, no pedagogical resources, no teacher coaching tools. Dominated by admin/back-office: attendance, fees, payroll, staff management. | Evidence of teaching-and-learning impact (learning outcomes, test score improvements, teacher adoption rates) |
| **Technologies supporting underserved learners** | **Not met** | ✅ Gender field only: `Male`, `Female` (from `constants.js` GENDERS). ✅ No disability/accessibility flags. ✅ No refugee/displaced learner indicators. ✅ No language localization beyond English. ✅ No gender-disaggregated analysis or reporting. | Active user counts disaggregated by gender; disability flags; refugee/learner displacement tracking; home-language support |
| **Learning platforms designed for rural/low-connectivity communities** | **Partially met** | ✅ Firebase offline persistence configured; `resetPersistence()` on school switch; `persistentLocalCache` with `persistentSingleTabManager`. ❌ Bundle size unknown; no PWA/service worker; no SMS/WhatsApp fallbacks. ❌ No data-cost metrics for end users; no offline sync conflict resolution documented. | Active MAU/DAU; bundle size profiler data; 2G/3G performance tests; SMS or USSD fallback plan |
| **Early-revenue, growth, or scaling stage, with a working product and demonstrated traction** | **Unknown** | Repo has a working product with auth, CRUD, exports, report generation. No revenue data, user counts, school count, or retention metrics in the codebase or docs. | Active schools count, paying schools, monthly recurring revenue, user retention, pilot outcomes |
| **NOT eligible: pre-revenue ideas** | **Not met** (if pre-revenue) | Code has functioning CRUD, auth, export — product is live/usable. But no revenue data. | Revenue figures, MRR, ARR, pricing model, payment collection evidence |
| **NOT eligible: primarily classroom-based training businesses** | **Met** | Alama is a school management system, not a training business. No course delivery, no lecture content. | N/A — not the business model |

---

## 3. Thematic Fit Scoring (0-5)

### 3a. Improving Teaching and Learning (0-5): **2**

**Why:** Alama provides infrastructure for grading, report cards, and exam result processing — which *can* support teaching and learning. However, the UI and data model are dominated by school administration: attendance, fees, payroll, staff management, and config. The core "teaching and learning" features (exams, marks, project work, report cards) are present but represent roughly 30-40% of the navigable surface; the rest is back-office. A reviewer would see this as a school administration tool that happens to include grading, not a teaching-and-learning platform.

**Lines that sit on the boundary:** `exams`, `exam_results`, `projectWork`, `reportCardService`, `computeIdentifier`, `getReportCardData` — these are genuine teaching-and-learning supports. But the admin-dominant nav, the hidden finance modules, and the lack of learner-centric features (progress tracking over time, learning gaps identification, parent-child communication about learning) push the score down.

### 3b. Supporting Underserved Learners (0-5): **1**

**Why:** The product has almost no inclusion infrastructure. Gender is binary (Male/Female) with no disaggregated counts or reporting. No disability flags, no accessibility profiles, no refugee/displaced learner tracking, no language localization. The `gender` field in student creation is optional and defaults to `''`. There is no way to filter or report on underserved subgroups.

**What's missing:** Optional gender identity beyond Male/Female, disability/accessibility flags, refugee/ displacement indicator, home language, gender-disaggregated analytics, accessibility settings.

### 3c. Low-Connectivity Readiness (0-5): **2**

**Why:** Firebase offline persistence is configured and `resetPersistence()` is properly implemented for school switching. The app bootstraps with `persistentLocalCache`. However:

- **Bundle size:** Unknown; Vite + React + Firebase is typically >500KB gzipped; need profiling.
- **2G/3G:** No evidence of payload optimization; exam results and student lists fetched with `getAllDocs()` which reads all docs in a collection — could be heavy for large schools.
- **PWA / Service Worker:** None configured; `vite.config.js` has no PWA plugin.
- **SMS / WhatsApp fallbacks:** None. All communication is through the web app.
- **Data cost to end users:** Unknown; no metrics on data per-operation.

What works: offline cache, school-switch persistence clearing, Firebase's built-in offline retry.

---

## 4. Gap Analysis (CTO View)

| Gap | Type | Impact on Selection Odds | Risk to Existing Functionality |
|---|---|---|---|
| **No custom claims with `schoolId`** (multi-tenancy not live) | Evidence + Product | **High** — Rules default to deny; reviewer expects Uganda-deployed multi-tenant SaaS | **Low** — additive migration; no schema changes to existing collections, only adding `schoolId` field and setting claims |
| **Teaching-and-learning framing** (admin-dominant UI) | Narrative | **Medium** — Reviewer may not see teaching-and-learning as the primary value prop | **Low** — can be addressed by repositioning docs, feature-flagged teaching modules, dashboard widgets |
| **No inclusion/disaggregation data** (gender, disability, refugee) | Evidence + Narrative | **High** — Explicitly looked for under eligibility and thematic fit | **Low** — optional flags, no schema rewrites; add fields to student/profile, gate behind consent |
| **Low-connectivity readiness gaps** (bundle size, PWA, SMS fallbacks) | Product | **Medium** — Reviewer will test on low-end device / 2G | **Low** — offline caching already there; add lightweight views, compress payloads |
| **No revenue/traction metrics** | Evidence | **High** — Eligibility requires early-revenue or growth stage | **None** — founder-supplied data only |
| **Blockchain verification not deployed** | Narrative | **Low** — cool feature but not expected for this fellowship | **None** — standalone backend, no frontend changes needed |
| **Finance modules hidden behind flags** | Product | **Low** — already architected as feature-flagged | **None** — flags can be turned on for demo; no code changes needed |

**Key insight:** Most gaps are *evidence* or *narrative* gaps, not code gaps. The product code is coherent and functional; the missing pieces are data, metrics, and inclusive design — things the founder needs to supply or add additively.

---

## 5. Non-Breaking Tailoring Plan

| # | Addition | Why It Matters to Fellowship | Files/Modules touched (read-only reasoning) | Effort | Regression Risk | Ship Safely |
|---|---|---|---|---|---|---|
| **1** | **Aggregate traction metrics** (active schools, active learners, active teachers, MAU, monthly assessment records created, parent engagement counts, gender-disaggregated counts) — internal dashboard + export. | Provides the "demonstrated traction" eligibility evidence. Reviewers need numbers, not promises. | `lib/usage-dashboard.jsx` (new), add counter reads in `studentService.js`, `examService.js`, `attendanceService.js`; `configService.js` export additions. All reads from existing collections; no schema changes. | S | Low | Add `featureFlag: 'tractionMetrics'`; gated behind flag; export adds new fields only |
| **2** | **Learner progress insights** (at-risk flags: students with <50% average across terms; auto-computed from exam results + portfolio identifiers). | Shows teaching-and-learning impact; reviewer wants outcome data. | `services/resultsService.js` (add `computeAtRiskFlags`), `portfolioService.js` (read-only addition of `identifier` computation export), new component `learner-insights.jsx`. No existing flows modified. | M | Low | Feature flag `featureFlag: 'learnerInsights'`; separate nav item visible only when on |
| **3** | **Parent-facing summaries** (optional, behind flag: summary of student's grades, attendance, project work — opt-in per parent). | Parent communication is a teaching-and-learning enabler; reviewer values home-school connection. | `reportCardService.js` (add `parentSummary` computed field, no schema change), new `ParentSummary.jsx`. | M | Low | Feature flag; opt-in; no mandatory data collection |
| **4** | **Optional disability and accessibility flags** on student profiles (blind/low-vision, deaf/hard-of-hearing, neurodivergent — consent-aware). | Demonstrates inclusion; reviewer checks for disability tracking. Add `accessibilityFlags: ['blind', 'low-vision', 'deaf', 'hard-of-hearing', 'neurodivergent']` to student doc, optional, with consent note. | `studentService.js` (add field to `createStudent`/`updateStudent`, optional, default `[]`), `userService.js` (optional profile extension). No existing fields modified. | XS | Very Low | Add to Firestore profile, not Auth; consent checkbox in import/create UI; default empty |
| **5** | **Refugee/displaced learner indicator** (optional, consent-aware, data-protection compliant under Uganda Data Protection and Privacy Act). | Directly addresses fellowship theme "technologies supporting underserved learners". | `studentService.js` add `displaced: { enabled: boolean, reason: 'refugee' | 'internally_displaced' | '', consented: boolean }` — optional, default ` { enabled: false, consented: false }`. | XS | Very Low | Add optional fields; no mandatory collection; consent toggle; privacy notice |
| **6** | **Lightweight views / reduced-payload lists** for low-connectivity (e.g., "compact" student list without guardian phone, just name + class + code). | Improves experience on 2G/3G; reviewer will test app on low-end Android. | New endpoint/service method `getStudentsCompact()` returning `{schoolpayCode, fullName, classLevel, stream}` only; called from existing `getStudents` when `filters.compact = true`. | XS | Low | Feature flag; default full list unchanged; new method only adds fields |
| **7** | **SMS/WhatsApp summary send** (from admin, feature-flagged: send a summary of attendance or results to a phone number). | Provides fallback for low-connectivity; reviewer appreciates pragmatic connectivity solutions. | New `services/smsService.js` (stub/SMS gateway integration, feature-flagged), UI button on report card / attendance page, env var `VITE_SMS_GATEWAY_URL`. | M | Medium | Feature flag gated; falls back to "not available"; no existing flow changed; SMS gateway config required |
| **8** | **Repositioning narrative** (position Alama as "teaching-and-learning enabler for under-resourced schools" in docs, pitch deck, onboarding flow). | Pure narrative; no code change. | `ADMIN_GUIDE.md` (add teaching-and-learning section), `IMPLEMENTATION_STATUS.md`, new `PITCH_ASSETS/` dir. | XS | None | Copy-only changes; frame existing features differently; add "learning outcomes" tag to existing nav items |
| **9** | **Gender-disaggregated counters** in config/app_config (counters for male/female students, enabled by optional non-binary field if admin opts in). | Evidence for inclusion theme. | `configService.js` add `maleStudentCount`, `femaleStudentCount` (optional, default 0) to `app_config`; compute from student list. | S | Low | Additive counters; default 0; no existing data harmed; opt-in computation |
| **10** | **12-month milestone tracking** (internal doc with milestones for inclusion, connectivity, traction metrics). | Shows roadmap to reviewer; founder commitment. | New `docs/12_MONTH_MILESTONES.md` (narrative only). | XS | None | Doc-only; no code changes. |

**Effort legend:** XS = extra-small (≤8 hours, one developer, additive fields only), S = small (≤1 day), M = medium (2-3 days), L = large (≥1 week).

**Regression risk legend:** Low = unlikely to break existing flows; Med = possible if flags misconfigured; High = structural changes to collections or auth.

---

## 6. Things We Should NOT Do

| Temptation | Why We Should NOT Do It |
|---|---|
| **Scope creep into a full LMS** (lessons, videos, content delivery, quizzes as a service) | Alama is a school management system; adding LMS functionality would dilute the product, increase complexity, and risk destabilizing existing schools. The fellowship values focused, locally-relevant solutions — not a broad-platform play. |
| **Schema rewrites / collection renames** | The migration script and security rules are designed to add `schoolId` incrementally. Rewriting doc IDs or moving collections to subcollections would break existing installations and require re-import of all data. |
| **Rushed AI-powered grading or automated assessment** | No training data, no Ugandan curriculum alignment validation, and adding AI would introduce opacity and governance risk. The "VERIFY WITH UNEB" notes on grade bands show we need human-in-the-loop certainty. |
| **Collecting sensitive learner data without governance** (e.g., full DOB, medical conditions, PII beyond what's needed) | Uganda's Data Protection and Privacy Act requires lawful basis, consent, and data minimization. Adding fields without consent mechanisms, data-retention policies, and export/deletion paths would create legal liability. |
| **Rushing multi-tenancy deployment into production** | The migration script is explicit: `--dry-run` first, full backup, operator-confirmed writes. Cutting over without the full migration (custom claims, `schoolId` on every doc, per-school config) would break tenant isolation and break schools' access. |
| **Removing or disabling existing admin features** (fees, payroll, attendance) to "focus on teaching" | These are paying customers' workflows. Disabling them would cause revenue loss and school churn. The feature-flag architecture exists precisely to allow additive positioning without subtraction. |
| **Changing the grading grade-band descriptors** (removing "VERIFY WITH UNEB" notes, auto-computing UNEB grades) | The grade bands are placeholders verified with UNEB (Uganda National Examinations Board). Changing them without UNEB partnership could produce incorrect report cards and liability for schools. |

---

## 7. Application Narrative Skeleton

Below are bullet-level answers with placeholders marked `[FOUNDER INPUT NEEDED]`. Every placeholder must be filled with actual data before submission.

### Problem
- [FOUNDER INPUT NEEDED: the specific problem Alama solves for Ugandan secondary schools — e.g., "manual grade computation, inability to generate UNEB-compliant report cards, absence of attendance tracking, fee reconciliation challenges"]
- [FOUNDER INPUT NEEDED: the pain point that is most acute — e.g., "teachers spend 3+ hours per term computing grades by hand; schools cannot produce NLSC-compliant report cards"]

### Solution
- [FOUNDER INPUT NEEDED: concise description of Alama as a digital solution — e.g., "Alama is a offline-first school management system for Ugandan secondary schools that automates exam result processing, report card generation (LEGACY and NLSC), student enrolment via SchoolPay import, attendance tracking, and fee/payroll management"]
- [FOUNDER INPUT NEEDED: how Alama improves teaching and learning specifically — e.g., "by automating grade computation, providing competence-based grading (NLSC), generating certificate-eligible reports, and exposing at-risk student identifiers so teachers can intervene early"]

### Target Learners
- [FOUNDER INPUT NEEDED: number of target learners — e.g., "approximately X,000 secondary school students across Y schools in Uganda"]
- [FOUNDER INPUT NEEDED: demographic breakdown — e.g., "% girls, % refugees, % persons with disabilities, % rural enrollment"]
- [FOUNDER INPUT NEEDED: grade/level focus — e.g., "S1–S4 (UCE/NLSC) and S5–S6 (UACE); currently aligned with UNEC curriculum"]

### Inclusion Angle
- [FOUNDER INPUT NEEDED: concrete inclusion features already built or being added — e.g., "optional gender identity tracking (beyond Male/Female), disability/accessibility flags (opt-in, consented), refugee/displaced learner indicator, gender-disaggregated analytics, bilingual UI support (English + local language phrase support)"]
- [FOUNDER INPUT NEEDED: how inclusion is designed — e.g., "all new optional fields are opt-in, consent-aware, and do not affect existing workflows; data is scoped per school under Uganda's Data Protection and Privacy Act"]

### Traction
- [FOUNDER INPUT NEEDED: active schools count — e.g., "Z schools actively using Alama"]
- [FOUNDER INPUT NEEDED: paying schools — e.g., "A schools pay recurring fees; B schools on trial/starter plan"]
- [FOUNDER INPUT NEEDED: active users/teachers — e.g., "T teachers, B bursars have active accounts"]
- [FOUNDER INPUT NEEDED: monthly assessment records created — e.g., "M exam results entered per month"]
- [FOUNDER INPUT NEEDED: retention / repeat-school metric — e.g., "X% of schools renew / continue after pilot term"]
- [FOUNDER INPUT NEEDED: any pilot outcomes — e.g., "reduced grade-computation time from 3 hours to 5 minutes per teacher; improved report card compliance with UNEC standards"]

### Business Model and Revenue
- [FOUNDER INPUT NEEDED: pricing model — e.g., "per-school annual license, tiered by student count; or per-student fee; or freemium with premium modules"]
- [FOUNDER INPUT NEEDED: revenue stage — e.g., "early-revenue: Z schools paying UGX Y per term; growth: expanding to new districts"]
- [FOUNDER INPUT NEEDED: payment collection method — e.g., "SchoolPay integration, mobile money, bank transfer; fees recorded in Alama, collected offline"]
- [FOUNDER INPUT NEEDED: any revenue friction — e.g., " schools adopt after SchoolPay import demo; sales cycle is admin-driven"]

### Why Alama in Uganda
- [FOUNDER INPUT NEEDED: contextual reason — e.g., "Uganda has X secondary schools, Y% without management software; high mobile money penetration (SchoolPay); government push to NLSC curriculum makes competence-based grading infrastructure timely"]
- [FOUNDER INPUT NEEDED: alignment with national policy — e.g., "matches Ministry of Education and Sports ICT in Education policy; supports competence-based curriculum transition for S1–S4"]

### What the Grant Would Unlock
- [FOUNDER INPUT NEEDED: specific use of funds — e.g., "product: add inclusion fields + low-connectivity views; go-to-market: pilot in 5 new districts; operations: hire inclusion/connectivity specialist; compliance: Uganda Data Protection compliance audit"]
- [FOUNDER INPUT NEEDED: measurable outcomes from grant — e.g., "within 12 months: 30% increase in active schools; 20% of schools using accessibility flags; gender-disaggregated reports available; MAU growth to Z"]

### 12-Month Milestones
- [FOUNDER INPUT NEEDED: Month 1–3 — e.g., "release inclusion flags (disability, displaced learner); implement gender-disaggregated counters; optimize bundle for 2G/3G; begin compliance review under Uganda Data Protection Act"]
- [FOUNDER INPUT NEEDED: Month 4–6 — e.g., "SMS/WhatsApp summary pilot in 3 schools; launch gender-disaggregated dashboard; mid-year traction report; 20% MAU growth"]
- [FOUNDER INPUT NEEDED: Month 7–9 — e.g., "iterate on at-risk learner flags; expand to 5 new districts; finalize blockchain verification deployment on Base Sepolia; NLSC grading refinements"]
- [FOUNDER INPUT NEEDED: Month 10–12 — e.g., "full inclusion dashboard export; 12-month impact report; readiness for next funding round or scale; product stability validation across 50+ schools"]

---

## 8. Prioritised 2–3 Week Plan

### Week 1 — Evidence Gathering & Narrative Foundations
| Day | Task | Owner | Output |
|---|---|---|---|
| D1 | Compile traction data: active schools, paying schools, MAU, monthly assessment records, from Firebase + export backups. | Founder/CTO | `traction-metrics.md` with hard numbers |
| D2 | Add gender-disaggregated counters to `config/app_config` (additive; default 0). | CTO | PR: add `maleStudentCount`, `femaleStudentCount` fields; recompute from student service |
| D3 | Add optional disability flags + refugee indicator to student service (optional fields, consent-aware). | CTO | PR: add `accessibilityFlags`, `displaced` to student schema; no existing data touched |
| D4 | Draft application narrative using skeleton from Section 7; fill knowns, mark placeholders. | Founder + CTO | Full narrative draft with [FOUNDER INPUT NEEDED] tags |
| D5 | Review firestore.rules and multi-tenancy readiness; run `--dry-run` of migration script on a copy of the DB. | CTO | `--dry-run` report; migration readiness assessment |

### Week 2 — Low-Connectivity & Inclusion Additions
| Day | Task | Owner | Output |
|---|---|---|---|
| D6 | Implement lightweight `getStudentsCompact()` view (name+class+code only) and feature-flagged nav item. | CTO | New service method + nav toggle; no existing flow broken |
| D7 | Add SMS/WhatsApp summary stub (feature-flagged; env var for gateway URL). | CTO | `smsService.js` stub + UI button on report card; falls back gracefully |
| D8 | Reduce payload on student/exam lists for low-connectivity; add `compact` filter option. | CTO | Modified `getStudents`/`getExams` with `filters.compact`; default unchanged |
| D9 | Finalize inclusion narrative for application; add disability/refugee framing to pitch assets. | Founder + CTO | Updated `ADMIN_GUIDE.md` section; new `PITCH_ASSETS/` copies |
| D10 | Package all evidence, metrics, narrative into application submission format. | Founder + CTO | Complete application draft ready for review |

### Week 3 — Polish & Submission Prep (if needed, can overlap)
| Day | Task | Owner | Output |
|---|---|---|---|
| D11 | Run full `--dry-run` migration; verify all academic docs can carry `schoolId`; document any blockers. | CTO | Migration dry-run report; rollback plan |
| D12 | Add traction dashboard (internal): active schools/learners/teachers + gender-disaggregated counts, exportable. | CTO | Internal dashboard component + export button |
| D13 | Final proofread of application; ensure every placeholder is either filled or explicitly marked as "to be provided later". | Founder + CTO | Submission-ready application |
| D14 | Buffer / risk mitigation: rehearse founder pitch; ensure all team members can answer likely reviewer questions. | Founder | Pitch rehearsal notes; Q&A prep document |

---

## 10 Most Important Founder Questions

1. **How many schools are actively using Alama today, and how many of those are paying (recurring fee) vs. trial/starter?** This is the single most critical evidence gap for the fellowship's "early-revenue or growth stage" criterion.

2. **What are the monthly active user counts (teachers, bursars, admins) and what is the retention rate (schools that renew after their first term)?** Without these numbers, the traction claim is unverifiable.

3. **What is the exact pricing model and per-school annual/term revenue?** Is it a license fee, per-student fee, or freemium-to-premium? What is the average revenue per paying school?

4. **Does Alama currently collect or plan to collect any data that could be considered sensitive under Uganda's Data Protection and Privacy Act (e.g., learner disability status, health information, granular location)?** What consent mechanisms are in place?

5. **What specific teaching-and-learning outcomes has Alama been measured against?** (e.g., improved pass rates, reduced grade-computation time, increased parent engagement.) Anecdotal feedback is not enough — the fellowship wants measurable impact.

6. **Is the development team and organization legally founded and based in Uganda?** (Company registration, team location, tax compliance.) The fellowship requires "locally founded and led."

7. **Are there pilot or pilot-like studies already conducted with schools?** What were the sample size, duration, and key findings? Can any data be shared (aggregated, anonymized)?

8. **What is the current internet connectivity profile of the target schools?** (2G/3G coverage, data costs per user, device types — Android phones vs. computers.) This informs the low-connectivity tailoring plan.

9. **What inclusion features are already in place or explicitly planned, and which require new funding?** (Gender diversity beyond Male/Female, disability flags, refugee indicator, home-language support.) What is the consent and data-protection framework?

10. **What would the Mastercard Foundation grant specifically enable that cannot be done otherwise?** (e.g., hiring a compliance officer, expanding to rural districts, adding SMS fallbacks, compliance audits, research partnerships.) The answer must be concrete and bounded.

---
*End of review. This document is read-only — no code, config, or data has been modified, created, or deleted.*
