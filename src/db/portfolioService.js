/**
 * PORTFOLIO SERVICE — `portfolios` collection
 * ==============================================
 *
 * Per-student result carrier for S1–S4 (UCE/NLSC) and S5–S6 (UACE).
 * Doc ID convention: portfolios/{studentId}_{academicYear} — deterministic,
 * idempotent; existing doc IDs are never changed.
 *
 * Each doc carries:
 *   - schoolId, studentId, schoolpayCode, classLevel, academicYear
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
  setDocument,
  updateDocument,
  db,
} from './firebase.js';

import {
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { getStudents } from './studentService.js';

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

// Queries are used instead of deterministic-ID `get()` calls because tenant
// rules evaluate `resource.data.schoolId`; a missing document would otherwise
// be rejected before the service can treat it as "not found".
async function findPortfolio(studentId, academicYear, schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to read a portfolio.');
  }

  const snap = await getDocs(
    query(
      collection(db, COL),
      where('schoolId', '==', schoolId),
      where('studentId', '==', studentId),
      where('academicYear', '==', academicYear)
    )
  );

  const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  docs.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  return docs[0] || null;
}

/** Create a portfolio doc without overwriting existing subject or AoI data. */
export const createPortfolio = async (data) => {
  const {
    studentId,
    schoolpayCode,
    classLevel,
    academicYear,
    schoolId,
  } = data;

  if (!schoolId) {
    throw new Error('schoolId is required to create a portfolio.');
  }

  if (!studentId || !academicYear) {
    throw new Error('studentId and academicYear are required.');
  }

  const existing = await findPortfolio(studentId, academicYear, schoolId);

  if (existing) {
    // Never reset an existing portfolio's subjects or AoI records.
    return existing;
  }

  const id = `${studentId}_${academicYear}`;
  const now = new Date().toISOString();

  const docData = {
    type: 'portfolio',
    schoolId,
    studentId,
    schoolpayCode,
    classLevel,
    academicYear,
    compulsorySubjects: [],
    optionalSubjects: [],
    projectWork: [],
    status: 'active',
    createdAt: now,
    updatedAt: now,
  };

  await setDocument(COL, id, docData);
  return { id, ...docData };
};

export const getPortfolio = async (studentId, academicYear, schoolId) => {
  if (!schoolId) {
    throw new Error('schoolId is required to read a portfolio.');
  }

  return findPortfolio(studentId, academicYear, schoolId);
};

export const listPortfolios = async (filters = {}) => {
  const { schoolId, classLevel, academicYear, status } = filters;

  if (!schoolId) {
    throw new Error('schoolId is required to list portfolios.');
  }

  const snap = await getDocs(
    query(
      collection(db, COL),
      where('schoolId', '==', schoolId)
    )
  );

  let results = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (classLevel) {
    results = results.filter((p) => p.classLevel === classLevel);
  }

  if (academicYear) {
    results = results.filter((p) => p.academicYear === academicYear);
  }

  if (status) {
    results = results.filter((p) => p.status === status);
  }

  return results.sort((a, b) => a.studentId.localeCompare(b.studentId));
};

/** Update compulsory subjects for a student's portfolio. */
export const updateCompulsorySubjects = async (
  studentId,
  academicYear,
  subjectName,
  schoolId,
  action = 'add'
) => {
  const portfolio = await getPortfolio(studentId, academicYear, schoolId);

  if (!portfolio) {
    throw new Error(`Portfolio not found for student ${studentId} in this school.`);
  }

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

  await updateDocument(COL, portfolio.id, {
    compulsorySubjects: updated,
    updatedAt: now,
  });

  return { ...portfolio, compulsorySubjects: updated, updatedAt: now };
};

/** Update optional subjects for a student's portfolio. */
export const updateOptionalSubjects = async (
  studentId,
  academicYear,
  subjectName,
  schoolId,
  action = 'add'
) => {
  const portfolio = await getPortfolio(studentId, academicYear, schoolId);

  if (!portfolio) {
    throw new Error(`Portfolio not found for student ${studentId} in this school.`);
  }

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

  await updateDocument(COL, portfolio.id, {
    optionalSubjects: updated,
    updatedAt: now,
  });

  return { ...portfolio, optionalSubjects: updated, updatedAt: now };
};

/** Record AoI marks, only within the owning school's portfolio. */
export const recordAoI = async (
  studentId,
  academicYear,
  subjectName,
  aois,
  term,
  schoolId
) => {
  const portfolio = await getPortfolio(studentId, academicYear, schoolId);

  if (!portfolio) {
    throw new Error(`Portfolio required before AoI entry for student ${studentId}.`);
  }

  const now = new Date().toISOString();

  const compulsory = [...(portfolio.compulsorySubjects || [])];
  const optional = [...(portfolio.optionalSubjects || [])];

  const compulsoryIndex = compulsory.findIndex(
    (s) => s.subjectName === subjectName
  );

  const optionalIndex = optional.findIndex(
    (s) => s.subjectName === subjectName
  );

  const subjectEntry = {
    subjectName,
    aois: (aois || []).map((a) =>
      a == null || a === '' ? '' : Number(a)
    ),
    term: term || '',
    year: academicYear,
  };

  // Preserve the existing subject category whenever possible.
  if (compulsoryIndex >= 0) {
    compulsory[compulsoryIndex] = {
      ...compulsory[compulsoryIndex],
      ...subjectEntry,
    };
  } else if (optionalIndex >= 0) {
    optional[optionalIndex] = {
      ...optional[optionalIndex],
      ...subjectEntry,
    };
  } else {
    const isCompulsory = (
      COMPULSORY_SUBJECTS[portfolio.classLevel] || []
    ).includes(subjectName);

    if (isCompulsory) {
      compulsory.push(subjectEntry);
    } else {
      optional.push(subjectEntry);
    }
  }

  await updateDocument(COL, portfolio.id, {
    compulsorySubjects: compulsory,
    optionalSubjects: optional,
    updatedAt: now,
  });

  return {
    ...portfolio,
    compulsorySubjects: compulsory,
    optionalSubjects: optional,
    updatedAt: now,
  };
};

/** Clear all AoIs for a subject in the owning school's portfolio. */
export const clearAoI = async (
  studentId,
  academicYear,
  subjectName,
  schoolId
) => {
  const portfolio = await getPortfolio(studentId, academicYear, schoolId);

  if (!portfolio) {
    throw new Error(`Portfolio not found for student ${studentId} in this school.`);
  }

  const now = new Date().toISOString();

  const updatedComp = (portfolio.compulsorySubjects || []).map((s) =>
    s.subjectName === subjectName ? { ...s, aois: [] } : s
  );

  const updatedOpt = (portfolio.optionalSubjects || []).map((s) =>
    s.subjectName === subjectName ? { ...s, aois: [] } : s
  );

  await updateDocument(COL, portfolio.id, {
    compulsorySubjects: updatedComp,
    optionalSubjects: updatedOpt,
    updatedAt: now,
  });

  return {
    ...portfolio,
    compulsorySubjects: updatedComp,
    optionalSubjects: updatedOpt,
    updatedAt: now,
  };
};

/** Compute the identifier using the owning school's portfolio. */
export const computeIdentifier = async (
  studentId,
  academicYear,
  bands,
  schoolId
) => {
  const portfolio = await getPortfolio(studentId, academicYear, schoolId);

  if (!portfolio) {
    throw new Error(`Portfolio required before identifier computation for student ${studentId}.`);
  }

  const compulsory = portfolio.compulsorySubjects || [];

  const allAoises = compulsory
    .map((s) => s.aois || [])
    .flat()
    .filter((a) => a !== '' && a !== undefined && !isNaN(a));

  const n = allAoises.length;

  if (n === 0) {
    return { identifier: 3, n: 0, average: null, eligible: false };
  }

  const average = Math.round(
    allAoises.reduce((sum, value) => sum + Number(value), 0) / n
  );

  const effectiveBands =
    bands ||
    (await import('../db/gradingSettingsService.js')).DEFAULT_IDENTIFIER_BANDS;

  let identifier = 3;

  for (const band of effectiveBands) {
    if (average >= band.minScore) {
      identifier = band.identifier;
      break;
    }
  }

  return {
    identifier,
    n,
    average,
    eligible: identifier !== 3,
  };
};

/** Seed portfolios for existing students in one school only. */
export const seedPortfoliosForStudents = async (
  schoolId,
  academicYear = new Date().getFullYear()
) => {
  if (!schoolId) {
    throw new Error('schoolId is required to seed portfolios.');
  }

  const students = await getStudents({ schoolId });
  const created = [];

  for (const student of students) {
    const studentId = student.schoolpayCode;

    if (!studentId) {
      continue;
    }

    const existing = await findPortfolio(studentId, academicYear, schoolId);

    if (existing) {
      continue;
    }

    const now = new Date().toISOString();

    const docData = {
      type: 'portfolio',
      schoolId,
      studentId,
      schoolpayCode: student.schoolpayCode,
      classLevel: student.classLevel,
      academicYear,
      compulsorySubjects: [],
      optionalSubjects: [],
      projectWork: [],
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    await setDocument(COL, `${studentId}_${academicYear}`, docData);
    created.push(studentId);
  }

  return created;
};
