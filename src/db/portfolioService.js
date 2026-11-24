/**
 * PORTFOLIO SERVICE — `portfolios` collection
 * ==============================================
 *
 * Per-student result carrier for S1–S4 (UCE/NLSC) and S5–S6 (UACE).
 * Doc ID convention: portfolios/{studentId}_{academicYear} — deterministic,
 * idempotent; existing doc IDs are never changed.
 *
 * Each doc carries:
 *   - studentId, schoolpayCode, classLevel, academicYear
 *   - compulsorySubjects: [{ subjectName, aois: [number], term, year }]
 *   - optionalSubjects: [{ subjectName, aois: [number], term, year }]
 *   - projectWork: [{ achievementLevel, subjectOrArea, notes, year }]
 *   - status: 'active' | 'inactive'
 *   - updatedAt
 *
 * Per SUPERSESSION NOTICE:
 *   - S1–S4 (UCE/NLSC): identifier (1–3) computed from average AoI score
 *     across compulsory subjects in the term; blanks excluded; dynamic n.
 *   - S5–S6 (UACE): separate track; points, grades, positions apply.
 *   - AoI entry is GATED: a student must have a portfolio doc before AoIs
 *     can be recorded for any subject.
 *   - Every AoI traces: student → subject portfolio → class → term → year.
 */

import {
  getAllDocs, safeGet, setDocument, updateDocument, deleteDocument, generateId,
} from './firebase.js';

const COL = 'portfolios';

/** All class levels. */
export const CLASS_LEVELS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

/** Compulsory subjects per class level under the NLSC blueprint. */
export const COMPULSORY_SUBJECTS = {
  S1: ['Mathematics', 'English', 'Swahili', 'Home Economics'],
  S2: ['Mathematics', 'English', 'Swahili', 'Civics'],
  S3: ['Mathematics', 'English', 'Swahili', 'Geography', 'Business Studies'],
  S4: ['Mathematics', 'English', 'Swahili', 'Physics', 'Chemistry'],
  S5: [],  // UACE: no compulsory subjects defined here; combination rules apply
  S6: [],
};

/** Default AoI score when none recorded yet (placeholder). */
export const DEFAULT_AOI_SCORE = '';

/** Create or replace a portfolio doc (deterministic idempotent write). */
export const createPortfolio = async (data) => {
  const { studentId, schoolpayCode, classLevel, academicYear } = data;
  const id = `${studentId}_${academicYear}`;

  const now = new Date().toISOString();

  // Ensure classLevel has a valid compulsory list; defaults to empty if unknown.
  const defaultCompulsory = COMPULSORY_SUBJECTS[classLevel] || [];

  const docData = {
    type:               'portfolio',
    studentId,
    schoolpayCode,
    classLevel,
    academicYear,
    compulsorySubjects: [],
    optionalSubjects:   [],
    projectWork:        [],
    status:             'active',
    createdAt:          now,
    updatedAt:          now,
  };

  await setDocument(COL, id, docData);
  return { id, ...docData };
};

/** Get a single portfolio by deterministic doc ID. */
export const getPortfolio = async (studentId, academicYear) => {
  const id = `${studentId}_${academicYear}`;
  return safeGet(COL, id);
};

/** List all portfolios, optionally filtered by classLevel or academicYear. */
export const listPortfolios = async (filters = {}) => {
  let results = await getAllDocs(COL);
  if (filters.classLevel)
    results = results.filter((p) => p.classLevel === filters.classLevel);
  if (filters.academicYear)
    results = results.filter((p) => p.academicYear === filters.academicYear);
  if (filters.status)
    results = results.filter((p) => p.status === filters.status);
  return results.sort((a, b) => a.studentId.localeCompare(b.studentId));
};

/** Update compulsory subjects for a student's portfolio.
 *  Admin bulk-assign: sets compulsorySubjects to the class's full list.
 *  Teacher individual: appends a single subject with empty AoIs.
 */
export const updateCompulsorySubjects = async (studentId, academicYear, subjectName, action = 'add') => {
  const portfolio = await getPortfolio(studentId, academicYear);
  if (!portfolio) throw new Error(`Portfolio not found for student ${studentId} in ${academicYear}`);

  const now = new Date().toISOString();
  let updated = [...(portfolio.compulsorySubjects || [])];

  if (action === 'add') {
    if (!updated.some((s) => s.subjectName === subjectName)) {
      updated.push({ subjectName, aois: [], term: '', year: academicYear });
    }
  } else if (action === 'remove') {
    updated = updated.filter((s) => s.subjectName !== subjectName);
  } else if (action === 'clear') {
    updated = [];
  }

  await updateDocument(COL, `${studentId}_${academicYear}`, {
    compulsorySubjects: updated,
    updatedAt: now,
  });
  return { ...portfolio, compulsorySubjects: updated, updatedAt: now };
};

/** Update optional subjects for a student's portfolio.
 *  Bulk assign per class; or individual add/remove.
 */
export const updateOptionalSubjects = async (studentId, academicYear, subjectName, action = 'add') => {
  const portfolio = await getPortfolio(studentId, academicYear);
  if (!portfolio) throw new Error(`Portfolio not found for student ${studentId} in ${academicYear}`);

  const now = new Date().toISOString();
  let updated = [...(portfolio.optionalSubjects || [])];

  if (action === 'add') {
    if (!updated.some((s) => s.subjectName === subjectName)) {
      updated.push({ subjectName, aois: [], term: '', year: academicYear });
    }
  } else if (action === 'remove') {
    updated = updated.filter((s) => s.subjectName !== subjectName);
  } else if (action === 'clear') {
    updated = [];
  }

  await updateDocument(COL, `${studentId}_${academicYear}`, {
    optionalSubjects: updated,
    updatedAt: now,
  });
  return { ...portfolio, optionalSubjects: updated, updatedAt: now };
};

/** Record AoI marks for a subject in a student's portfolio.
 *  GATED: throws if portfolio does not exist (per SUPERSESSION NOTICE).
 *  Only the most recent term's AoIs are kept per subject (overwrites prior term).
 */
export const recordAoI = async (studentId, academicYear, subjectName, aois, term) => {
  const portfolio = await getPortfolio(studentId, academicYear);
  if (!portfolio) throw new Error(`Portfolio required before AoI entry for student ${studentId}`);

  const now = new Date().toISOString();

  // Ensure compulsorySubjects or optionalSubjects array has this subject;
  // initialise with empty AoIs if missing.
  let subjectEntry = portfolio.compulsorySubjects
    .find((s) => s.subjectName === subjectName);
  if (!subjectEntry) {
    subjectEntry = { subjectName, aois: [], term: '', year: academicYear };
    // Add to compulsory if the subject is on the class's compulsory list;
    // otherwise add to optional.
    const isCompulsory = (COMPULSORY_SUBJECTS[portfolio.classLevel] || []).includes(subjectName);
    if (isCompulsory) {
      await updateCompulsorySubjects(studentId, academicYear, subjectName, 'add');
    } else {
      await updateOptionalSubjects(studentId, academicYear, subjectName, 'add');
    }
    subjectEntry = portfolio.compulsorySubjects
      .find((s) => s.subjectName === subjectName) ||
      portfolio.optionalSubjects.find((s) => s.subjectName === subjectName);
  }

  // Record AoIs: overwrite the term's entry. aois is an array of numbers
  // (0-100), blanks excluded at display/compute time.
  subjectEntry.aois = aois.map((a) => (a == null || a === '' ? '' : Number(a)));
  subjectEntry.term = term || '';
  subjectEntry.year = academicYear;

  const updatedComp = portfolio.compulsorySubjects.map((s) =>
    s.subjectName === subjectName ? subjectEntry : s
  );
  const updatedOpt = portfolio.optionalSubjects.map((s) =>
    s.subjectName === subjectName ? subjectEntry : s
  );

  await updateDocument(COL, `${studentId}_${academicYear}`, {
    compulsorySubjects: updatedComp,
    optionalSubjects: updatedOpt,
    updatedAt: now,
  });
  return { ...portfolio, compulsorySubjects: updatedComp, optionalSubjects: updatedOpt, updatedAt: now };
};

/** Clear all Aois for a subject in a student's portfolio. */
export const clearAoI = async (studentId, academicYear, subjectName) => {
  const portfolio = await getPortfolio(studentId, academicYear);
  if (!portfolio) throw new Error(`Portfolio not found for student ${studentId}`);

  const now = new Date().toISOString();

  const updatedComp = portfolio.compulsorySubjects.map((s) =>
    s.subjectName === subjectName ? { ...s, aois: [] } : s
  );
  const updatedOpt = portfolio.optionalSubjects.map((s) =>
    s.subjectName === subjectName ? { ...s, aois: [] } : s
  );

  await updateDocument(COL, `${studentId}_${academicYear}`, {
    compulsorySubjects: updatedComp,
    optionalSubjects: updatedOpt,
    updatedAt: now,
  });
  return { ...portfolio, compulsorySubjects: updatedComp, optionalSubjects: updatedOpt, updatedAt: now };
};

/** Compute the identifier (1|2|3) for a student's portfolio in a given term.
 *  Gated: throws if portfolio does not exist.
 *  Uses admin-editable identifier bands from gradingSettings.
 *  Dynamic n = number of non-blank AoIs across compulsory subjects; blanks excluded.
 *  Returns { identifier, n, average, eligible }.
 */
export const computeIdentifier = async (studentId, academicYear, bands) => {
  const portfolio = await getPortfolio(studentId, academicYear);
  if (!portfolio) throw new Error(`Portfolio required before identifier computation for student ${studentId}`);

  // Collect all AoIs from compulsory subjects, across the term.
  // For now we use the most recent AoIs stored per subject; in a full term
  // the UI would aggregate across all recorded terms.
  const compulsory = portfolio.compulsorySubjects || [];
  const allAoises = compulsory
    .map((s) => s.aois || [])
    .flat()
    .filter((a) => a !== '' && a !== undefined && !isNaN(a));

  const n = allAoises.length;
  if (n === 0) return { identifier: 3, n: 0, average: null, eligible: false };

  const average = Math.round(allAoises.reduce((s, a) => s + a, 0) / n);

  // Use provided bands or fall back to grading settings defaults
  const effectiveBands = bands || (await import('../db/gradingSettingsService.js')).DEFAULT_IDENTIFIER_BANDS;

  let identifier = 3;
  for (const band of effectiveBands) {
    if (average >= band.minScore) {
      identifier = band.identifier;
      break;
    }
  }

  const eligible = identifier !== 3;

  return { identifier, n, average, eligible };
};

/** Seed portfolios for all existing students (one per student+academicYear). */
export const seedPortfoliosForStudents = async (academicYear = new Date().getFullYear()) => {
  const all = await getAllDocs('students');
  const created = [];
  for (const s of all) {
    const id = `${s.schoolpayCode}_${academicYear}`;
    const existing = await safeGet(COL, id);
    if (existing) continue; // already seeded
    const now = new Date().toISOString();
    await setDocument(COL, id, {
      type:               'portfolio',
      studentId:          s.schoolpayCode,
      schoolpayCode:      s.schoolpayCode,
      classLevel:         s.classLevel,
      academicYear,
      compulsorySubjects: [],
      optionalSubjects:   [],
      projectWork:        [],
      status:             'active',
      createdAt:          now,
      updatedAt:          now,
    });
    created.push(s.schoolpayCode);
  }
  return created;
};

/** Export all portfolio-related utilities. */