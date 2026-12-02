# Contributing to Alama

Thank you for wanting to contribute to **Alama** — a School Management System
for Ugandan secondary schools. This guide explains how you can help drive
tech innovation in verifiable academic reporting.

---

## Development Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A Firebase project (see [SETUP.md](SETUP.md) for details)

### Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure Firebase
# - Copy .env.example to .env and add your Firebase web app config
# - Enable Email/Password auth in Firebase Console
# - Deploy Firestore rules: firebase deploy --only firestore:rules

# 3. Start the development app
npm run dev
```

The app will open in Electron. On first launch, the **Setup Wizard** appears.

---

## Project Structure

| Directory | Purpose |
|-----------|---------|
| `src/components/` | React UI components |
| `src/contexts/` | React context providers (auth, settings, etc.) |
| `src/db/` | Firebase/Firestore interactions |
| `src/services/` | Business logic (grading, ranking, marks entry) |
| `src/utils/` | Helper functions |
| `src/pages/` | Page-level components (route-backed) |
| `electron/` | Electron-main process |
| `public/` | Static assets (HTML, favicons, etc.) |

---

## Coding Conventions

- **React components** use functional components with hooks.
- **TailwindCSS** for styling — follow the existing utility-first patterns.
- **Firebase Firestore** — all data operations go through the service layer in `src/services/`.
- **Type safety** — prefer explicit types; the codebase uses plain JS but avoid `any` where possible.
- **Commits** — use present tense, imperative mood ("Add verifiable reporting", not "Added verifiable reporting").

---

## Adding a New Grading Feature

1. **Define the Firestore schema** — add or update collection(s) in `src/db/firestore.js`.
2. **Update security rules** in `firestore.rules` if the new collection needs role-based access.
3. **Implement the computation** in `src/services/` — keep grading logic separate from UI.
4. **Add UI** — a new page under `src/pages/` or a component under `src/components/`.
5. **Write tests** — add a test in `src/services/__tests__/` matching the pattern of existing tests.
6. **Update this CHANGELOG** — follow the "Added" format under the next version.

---

## Report Verifiability Guidelines

When adding or modifying features that affect academic reports:

- **Preserve auditability** — every change should be traceable (who, what, when).
- **Never silently overwrite** — if a migration or recomputation is needed, do it as a dry-run with backup first.
- **Keep grading settings versioned** — `config/grading_settings` should record weights and grade bands.
- **Document formula changes** — if the CA/exam weight formula changes, update `VERIFIABLE_REPORTING.md`.
- **Run the unit tests** — `npm test` must pass before merging.

---

## Pull Request Process

1. Fork the repo and create a branch from `main`:
   ```bash
   git checkout -b feature/foo-bar
   ```
2. Make your changes. Ensure all existing tests pass.
3. Add or update tests for your changes.
4. Update `CHANGELOG.md` with a summary of what you added/changed.
5. Commit:
   ```bash
   git commit -m "feat: add foo bar feature"
   ```
6. Push and open a PR against the `main` branch.

The maintainers will review the PR, run integration checks, and either merge or request changes.

---

## Questions & Discussion

- Open an issue for bugs or feature requests.
- Use [Discussions](https://github.com/your-org/alama/discussions) for Q&A and design feedback.
- For urgent security concerns, email the maintainers directly.

---

## License

By contributing, you agree that your contributions will be licensed under the
[MIT License](LICENSE.md) (the same as this project).