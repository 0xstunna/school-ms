# Changelog

All notable changes to **Alama** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- **Verifiable academic reporting** — Full audit trail for all marks, grades, and project work. Every report card can be traced back to its source data.
- **Dual grading models** — Support for both legacy UCE (aggregate/division) and new NLSC (competence-based) grading in the same app.
- **SchoolPay student import** — Bulk import students from SchoolPay exports with column mapping, preview, and idempotent commits.
- **Project work tracking** — Record project work as a standalone line on NLSC report cards with achievement levels (A–E).
- **Class broadsheets** — Whole-class view on one landscape page with SchoolPay codes for finance alignment.
- **Fee tracking** — Fee structures per class/term, payment recording, and expense tracking for bursars.
- **Offline-first support** — Firestore persistent local cache (IndexedDB) so the app works offline and syncs when reconnected.
- **Web-based deployment** — Alama is deployed as a progressive web application (PWA). No Electron desktop shell; multi-tenant deployment via Firebase Hosting or any static web host. Each school gets its own deployment URL (e.g., `your-school.alama.app`).

### Changed
- Refactored grading pipeline to separate CA/exam weights per class.
- Updated NLSC report card format to include project work and certificate eligibility.
- Improved SchoolPlay import column mapping UX.
- Migrated settings UI to use Firebase-backed config documents.

### Deprecated
- None yet.

### Fixed
- Blank marks now correctly distinguished from zero marks.
- Migration script now does dry-run by default with backup before writing.
- Fixed class/stream filtering on exam creation.

### Security
- Firestore rules locked to version 2 with admin-only writes where required.
- Passwords never stored in plain text; auth handled via Firebase Auth.

---

## [1.0.0] - 2024-01-01

**Initial release** featuring:
- Mark entry and validation per exam
- Report card generation (per-student and class broadsheets)
- SchoolProfile setup (name, motto, address, academic year, term)
- Admin user creation and role-based access
- Firebase Auth with Email/Password
- Basic Firestore security rules