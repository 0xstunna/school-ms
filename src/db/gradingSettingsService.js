/**
 * GRADING SETTINGS SERVICE — `config/grading_settings` document
 * ==============================================================
 *
 * NLSC grade-band cut-offs, CA/exam weights and the certificate rule live here.
 * Seeded by the migration as placeholders flagged "VERIFY WITH UNEB" and
 * editable by admin only (Settings → Grading). Legacy grading ignores these.
 *
 * Document shape:
 * {
 *   type: 'grading_settings',
 *   version: 1,
 *   caWeight: 0.2,                      // fraction, admin-editable (default 20%)
 *   examWeight: 0.8,                    // fraction, admin-editable (default 80%)
 *   certificateRule: { minSubjectsAtDOrAbove: 1 },
 *   gradeBands: [                       // sorted by min descending; placeholders flagged VERIFY WITH UNEB
 *     { letter: 'A', min: 80, descriptor: 'exceptional', note: 'VERIFY WITH UNEB' },
 *     { letter: 'B', min: 65, descriptor: 'outstanding', note: 'VERIFY WITH UNEB' },
 *     { letter: 'C', min: 50, descriptor: 'satisfactory', note: 'VERIFY WITH UNEB' },
 *     { letter: 'D', min: 35, descriptor: 'basic', note: 'VERIFY WITH UNEB' },
 *     { letter: 'E', min: 0,  descriptor: 'elementary', note: 'VERIFY WITH UNEB' },
 *   ],
 *   updatedAt, updatedBy
 * }
 */

import { safeGet, setDocument, updateDocument } from './firebase.js';

const COL = 'config';
const DOC = 'grading_settings';

export const getGradingSettings = async () => {
  try {
    const saved = await safeGet(COL, DOC);
    if (!saved) return { ...DEFAULT_GRADING_SETTINGS };
    // Merge saved values over defaults. Replace arrays wholesale (gradeBands)
    // — never merge by index. Never return null to callers.
    return {
      ...DEFAULT_GRADING_SETTINGS,
      ...saved,
      gradeBands: Array.isArray(saved.gradeBands) && saved.gradeBands.length
        ? saved.gradeBands
        : [...DEFAULT_GRADING_SETTINGS.gradeBands],
    };
  } catch {
    // Fall back to defaults if the fetch fails (e.g. Firestore unreachable).
    return { ...DEFAULT_GRADING_SETTINGS };
  }
};

export const createOrUpdateGradingSettings = async (data, updatedBy) => {
  const now = new Date().toISOString();
  const existing = await safeGet(COL, DOC);

  const docData = {
    type:            'grading_settings',
    version:         1,
    caWeight:        data.caWeight        !== undefined ? Number(data.caWeight)        : 0.2,
    examWeight:      data.examWeight      !== undefined ? Number(data.examWeight)      : 0.8,
    certificateRule: data.certificateRule || { minSubjectsAtDOrAbove: 1 },
    gradeBands:      Array.isArray(data.gradeBands) && data.gradeBands.length
      ? data.gradeBands
      : [
          { letter: 'A', min: 80, descriptor: 'exceptional',   note: 'VERIFY WITH UNEB' },
          { letter: 'B', min: 65, descriptor: 'outstanding',   note: 'VERIFY WITH UNEB' },
          { letter: 'C', min: 50, descriptor: 'satisfactory',  note: 'VERIFY WITH UNEB' },
          { letter: 'D', min: 35, descriptor: 'basic',         note: 'VERIFY WITH UNEB' },
          { letter: 'E', min: 0,  descriptor: 'elementary',    note: 'VERIFY WITH UNEB' },
        ],
    updatedAt: now,
    updatedBy,
    ...(existing ? {} : { createdAt: now }),
  };

  await setDocument(COL, DOC, docData);
  return { id: DOC, ...docData };
};

export const updateGradingSettings = async (updates, updatedBy) => {
  const existing = await safeGet(COL, DOC);
  if (!existing) throw new Error('Grading settings not initialized. Run setup/migration first.');
  await updateDocument(COL, DOC, {
    ...updates,
    updatedAt: new Date().toISOString(),
    updatedBy,
  });
  return safeGet(COL, DOC);
};

/** Default (placeholder) bands — exported so the migration can seed them. */
export const DEFAULT_GRADE_BANDS = [
  { letter: 'A', min: 80, descriptor: 'exceptional',   note: 'VERIFY WITH UNEB' },
  { letter: 'B', min: 65, descriptor: 'outstanding',   note: 'VERIFY WITH UNEB' },
  { letter: 'C', min: 50, descriptor: 'satisfactory',  note: 'VERIFY WITH UNEB' },
  { letter: 'D', min: 35, descriptor: 'basic',         note: 'VERIFY WITH UNEB' },
  { letter: 'E', min: 0,  descriptor: 'elementary',    note: 'VERIFY WITH UNEB' },
];

export const DEFAULT_CERTIFICATE_RULE = { minSubjectsAtDOrAbove: 1 };
export const DEFAULT_CA_WEIGHT = 0.2;
export const DEFAULT_EXAM_WEIGHT = 0.8;

/**
 * Default (placeholder) grading settings used when the Firestore
 * `config/grading_settings` document is missing or the fetch fails, so that
 * results computation (and any consumer reading `.gradeBands`) never receives
 * `null` settings.
 *
 * These grade bands are PLACEHOLDERS flagged "VERIFY WITH UNEB":
 * VERIFY WITH UNEB before printing real report cards.
 */
export const DEFAULT_GRADING_SETTINGS = {
  version:         1,
  caWeight:        DEFAULT_CA_WEIGHT,
  examWeight:      DEFAULT_EXAM_WEIGHT,
  certificateRule: DEFAULT_CERTIFICATE_RULE,
  gradeBands:      [...DEFAULT_GRADE_BANDS],
};

/** Identifier bands for the 1–3 school identifier (not UNEB grades).
 *  Mapped from average AoI score; admin‑editable via Settings → Grading.
 *  Default bands: score >= 80 → identifier 1; >= 65 → identifier 2; else → identifier 3.
 */
export const DEFAULT_IDENTIFIER_BANDS = [
  { identifier: 1, minScore: 80, descriptor: 'excellent',   note: 'VERIFY WITH UNEB' },
  { identifier: 2, minScore: 65, descriptor: 'satisfactory', note: 'VERIFY WITH UNEB' },
  { identifier: 3, minScore: 0,  descriptor: 'basic',       note: 'VERIFY WITH UNEB' },
];

/** Default result‑code thresholds (admin‑editable via Settings → Grading). */
export const DEFAULT_RESULT_CODE_THRESHOLDS = {
  result1MinSubjectsAtDOrAbove: 2,
  result1MinProjectWork: 1,
  result2MinProjectWork: 0,
};
