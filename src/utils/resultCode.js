/**
 * RESULT CODE — UNEB-derived result levels (1 / 2 / 3)
 * ===================================================
 *
 * Pure function — no Firestore, no Date, no Math.random().
 * Determines a learner's result level based on three independent checks,
 * then falls back to UNEB Result Code thresholds if all checks pass.
 *
 * Result levels:
 *   1  = Full programme (all AoIs recorded, project work present,
 *        subject in portfolio, Result Code threshold met)
 *   2  = Partial (some AoIs missing, or project work absent,
 *        or subject not in portfolio, but sufficient evidence exists)
 *   3  = Not gradable (insufficient evidence: no AoIs, subject not
 *        in portfolio, or no project work score — school cannot
 *        determine a result; UNEB Result Code also returns 3)
 *
 * Admin-editable thresholds live in `gradingSettings.resultCode`.
 * Defaults: result1MinSubjectsAtDOrAbove = 2,
 *           result1MinProjectWork = 1,
 *           result2MinProjectWork = 0.
 *
 * @param {object} opts
 * @param {number[]} opts.aois            - array of AoI scores (null excluded)
 * @param {boolean} opts.inPortfolio      - subject is assigned to student's portfolio
 * @param {string|number|null} opts.projectWorkScore - project work achievement level score (A=5,B=4,C=3,D=2,E=1, or null)
 * @param {object} opts.thresholds        - admin-editable { result1MinSubjectsAtDOrAbove, result1MinProjectWork, result2MinProjectWork }
 * @returns {{result: 1|2|3, eligible: boolean, warning?: string}}
 */
export function resultCode({ aois, inPortfolio, projectWorkScore, thresholds } = {}) {
  // ---------------------------------------------------------------
  // 1. Independent school-level checks (order matters; first win)
  // ---------------------------------------------------------------

  // No AoIs recorded at all → Not gradable
  if (!aois || aois.length === 0) {
    return { result: 3, eligible: false, warning: 'No AoIs recorded — cannot compute result.' };
  }

  // Subject not in portfolio → Not gradable (per SUPERSESSION NOTICE)
  if (!inPortfolio) {
    return { result: 3, eligible: false, warning: 'Subject not in student portfolio.' };
  }

  // No project work score → Result 3 (not gradable for certificate)
  if (projectWorkScore == null || projectWorkScore === '') {
    return { result: 3, eligible: false, warning: 'No project work score recorded.' };
  }

  // ---------------------------------------------------------------
  // 2. Apply admin-editable thresholds (from gradingSettings)
  // ---------------------------------------------------------------
  const { result1MinSubjectsAtDOrAbove = 2,
           result1MinProjectWork = 1,
           result2MinProjectWork = 0 } = thresholds || {};

  // Count AoIs at D or above (letter rank: A=5, B=4, C=3, D=2, E=1)
  const LETTER_RANK = { A: 5, B: 4, C: 3, D: 2, E: 1 };
  const dOrAboveCount = aois.filter((a) => (LETTER_RANK[a] || 0) >= LETTER_RANK.D).length;

  // Result 1: Full programme
  //   - Sufficient subjects at D or above
  //   - Minimum project work score
  if (dOrAboveCount >= result1MinSubjectsAtDOrAbove &&
      Number(projectWorkScore) >= result1MinProjectWork) {
    return { result: 1, eligible: true };
  }

  // Result 2: Partial
  //   - Below Result 1 threshold on either subjects or project work,
  //     but project work score meets the lower bar
  if (Number(projectWorkScore) >= result2MinProjectWork) {
    return { result: 2, eligible: false };
  }

  // ---------------------------------------------------------------
  // 3. Fall back to UNEB Result Code logic (pure, admin-editable)
  // ---------------------------------------------------------------
  // If we reach here, we have AoIs + portfolio + project work,
  // but didn't hit Result 1 or 2 thresholds. Delegate to UNEB Result Code.
  // The UNEB Result Code is also admin-edurable and returns 1/2/3.
  // Default UNEB logic: if dOrAboveCount >= 1 → Result 1, else → Result 3.
  // Admin can override via thresholds; if no custom thresholds supplied,
  // we use the pure UNEB fallback below.

  const unebResult = unebResultCode({ dOrAboveCount, projectWorkScore, thresholds });
  return unebResult;
}

/**
 * UNEB Result Code — pure fallback logic.
 * Result 1 = at least one subject at D or above + project work present
 * Result 2 = project work present but no subjects at D or above
 * Result 3 = insufficient evidence
 *
 * Admin can customise via `thresholds.uneb` object:
 *   { minDOrAbove: number, minProjectWork: number }
 */
function unebResultCode({ dOrAboveCount, projectWorkScore, thresholds } = {}) {
  const { uneb } = thresholds || {};
  const { minDOrAbove = 1, minProjectWork = 1 } = uneb || {};

  // Result 1: at least minDOrAbove subjects at D or above AND project work meets min
  if (dOrAboveCount >= minDOrAbove && Number(projectWorkScore) >= minProjectWork) {
    return { result: 1, eligible: true };
  }

  // Result 2: project work present but no min D+ subjects
  if (Number(projectWorkScore) >= 1 && dOrAboveCount < minDOrAbove) {
    return { result: 2, eligible: false };
  }

  // Result 3: insufficient evidence
  return { result: 3, eligible: false };
}

// Export helpful constants for the UI / admin bands
export const LETTER_RANK = { A: 5, B: 4, C: 3, D: 2, E: 1 };
export const DEFAULT_THRESHOLDS = {
  result1MinSubjectsAtDOrAbove: 2,
  result1MinProjectWork: 1,
  result2MinProjectWork: 0,
};