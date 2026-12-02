# � Verifiable Academic Reporting

**Alama** is built so that every report card, broadsheet, and grade entry can be
independently verified — by teachers, administrators, parents, and even external
examiners. This page explains how verifiability is achieved, what data is
auditable, and how to validate reports against the source.

---

## Verification Goals

| Goal | How Alama Achieves It |
|------|----------------------|
| **Traceability** | Every mark, grade, and project-work entry is stored in Firestore with a complete audit trail (who entered it, when, and for which exam). |
| **Immutability** | Historical exam marks and grades are never rewritten. Migration runs dry-run by default, backs up before writing, and only sets a grading mode on classes — never touches marks. |
| **Auditability** | The `config/grading_settings` document records CA/exam weights and grade bands. Every export (JSON backup) includes grading settings so the computation model is preserved. |
| **Reproducibility** | Report cards and broadsheets are computed from the same Firestore data on every render. No cached or stale results — the UI always reads live data. |
| **External Verification** | Report cards include SchoolPay codes, student IDs, and class/stream info so cross-referencing with school records is deterministic. |

---

## How to Verify a Report Card

1. **Check the data source** — Open **Exams & Results** and verify the exam/subject exists and the term matches.
2. **Confirm grading model** — The report card footer shows whether the class uses **LEGACY (UCE)** or **NLSC (competence-based)**.
3. **Validate formula** — For NLSC classes, the final score is computed as:

   ```
   Final = CA × 20% + Exam × 80%
   ```

   CA and exam marks are per-student entries in `exam_results`. The percentages are
   editable in **Settings → NLSC Grading Settings**.
4. **Cross-check project work** — NLSC report cards include a separate project-work
   line. Verify the project achievement level (A–E) and assessor from the **Project Work** section.
5. **Check certificate eligibility** — For NLSC, a student is certificate-eligible
   if they have **subjects at grade D or above**. This is computed automatically and
   shown on the report card.
6. **Compare with the backup** — Export data (**Settings → Data backup / export**)
   and confirm the student’s marks, grades, and project work match the exported JSON.

---

## Audit Log Structure

Key Firestore collections that form the verification trail:

| Collection | Verifiable Fields | Typical Use |
|------------|-------------------|-------------|
| `exams` | `examName`, `type`, `date`, `class`, `stream`, `subject`, `outOf` | Identify the source exam |
| `exam_results` | `mark`, `status` (present/absent), `studentId`, `examId` | Individual student scores |
| `projectWork` | `title`, `subject`, `achievementLevel`, `assessor`, `notes` | NLSC project work records |
| `config/grading_settings` | `caWeight`, `examWeight`, `gradeBands` | Grading formula configuration |
| `users` | `role`, `active`, `assignedClasses` | Who entered the data |
| `config/setup` | Setup flag, first-admin guard | Audit first-time setup |

---

## Verification Commands (for developers)

### Export data for offline verification

```bash
# From the project root
npm run dev
# Then use the UI: Settings → Data backup / export → Export data (JSON)
```

### Validate NLSC computation

```js
// Example: given CA marks and exam marks, compute final grade
function computeFinalGrade(caMarks, examMarks, caWeight = 0.2, examWeight = 0.8) {
  const totalCa = caMarks.reduce((sum, m) => sum + m, 0) / caMarks.length;
  const totalExam = examMarks.reduce((sum, m) => sum + m, 0) / examMarks.length;
  const final = totalCa * caWeight + totalExam * examWeight;
  return final; // Map to A–E using grade bands from config/grading_settings
}
```

### Check certificate eligibility

```js
function isCertificateEligible(studentSubjectGrades) {
  // studentSubjectGrades: array of { subject, grade }
  // grade: 'A' | 'B' | 'C' | 'D' | 'E' (NLSC)
  const passing = studentSubjectGrades.every(s => 
    ['A', 'B', 'C', 'D'].includes(s.grade)
  );
  return passing;
}
```

---

## Verification Checklist (before publishing)

- [ ] Grading model per class is correctly set (LEGACY vs NLSC)
- [ ] CA/exam weights are saved in **Settings → NLSC Grading Settings** and match the report card computations
- [ ] No marks are blank for present students (blank = absent, treated separately)
- [ ] Project work records exist for NLSC classes and achievement levels are assigned
- [ ] Certificate eligibility is correctly computed for each student
- [ ] School logo is uploaded (appears on report cards and broadsheets)
- [ ] Export backup has been taken and stored securely

---

## Principles

1. **Nothing is ever deleted.** Students are marked inactive, not removed. The audit trail persists.
2. **Blank marks are not zero.** Leave a mark blank if a student was absent — this is intentional and verifiable.
3. **SAVE marks as you go.** Entering marks without saving is lost if you navigate away.
4. **Back up before term ends.** Use **Settings → Export data** at least once per term.
5. **Grading settings are versioned.** Changing weights retroactively re-computes all reports — always verify after a weight change.