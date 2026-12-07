/**
 * CLASS SERVICE — `classes` collection
 * ===================================
 *
 * New collection that stores per-class academic configuration, in particular
 * `assessmentMode` ('LEGACY' | 'NLSC') so the grading system can be selected
 * per class. Introduced for the NLSC migration; existing classes that have no
 * document here fall back to the year-based rule (current-year S1–S4 -> NLSC,
 * everything else -> LEGACY) — see src/gradingSystems/index.js.
 *
 * Documents: { type: 'class', schoolId, classLevel, academicYear, assessmentMode,
 *              streams: ['A','B',...], updatedAt }
 *
 * ID convention:
 *   - New writes: class_${schoolId}_${classLevel}_${academicYear}
 *   - Legacy reads: class_${classLevel}_${academicYear} (migrated in place,
 *     preserving the original document ID and adding schoolId).
 */

import {
  safeGet, setDocument, updateDocument, deleteDocument, db,
} from './firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

const COL = 'classes';

/** All class levels. Kept here so this service is self-contained. */
export const CLASS_LEVELS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

/** Valid assessment modes. */
export const ASSESSMENT_MODES = { LEGACY: 'LEGACY', NLSC: 'NLSC' };

function scopedClassId(schoolId, classLevel, academicYear) {
  return `class_${schoolId}_${classLevel}_${academicYear}`;
}

// Find a class config for this school/year whether it uses the legacy or the
// school-scoped document ID. Returns the most recently updated match.
async function findClassConfig(classLevel, academicYear, schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to access class configuration.');
  }

  const snap = await getDocs(
    query(
      collection(db, COL),
      where('schoolId', '==', schoolId),
      where('classLevel', '==', classLevel),
      where('academicYear', '==', academicYear)
    )
  );

  const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  docs.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  return docs[0] || null;
}

/** List every class config document for the active school. */
export const listClasses = async (schoolId) => {
  if (!schoolId) {
    throw new Error('schoolId is required to list classes.');
  }

  const snap = await getDocs(
    query(collection(db, COL), where('schoolId', '==', schoolId))
  );

  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

/** Get the config for a single class/year (may be null). */
export const getClassConfig = async (classLevel, academicYear, schoolId) =>
  findClassConfig(classLevel, academicYear, schoolId);

/**
 * Create or update a class config. Admin-only in UI (see Settings page).
 * Never touches students, marks or grades.
 */
export const setClassConfig = async ({
  schoolId, classLevel, academicYear, assessmentMode, streams,
}) => {
  if (!schoolId) {
    throw new Error('schoolId is required to save class configuration.');
  }

  const existing = await findClassConfig(classLevel, academicYear, schoolId);
  const id = existing ? existing.id : scopedClassId(schoolId, classLevel, academicYear);
  const now = new Date().toISOString();

  const docData = {
    type:          'class',
    schoolId,                               // tenant identity — immutable
    classLevel,
    academicYear,
    assessmentMode,
    streams:       streams || [],
    updatedAt:     now,
    ...(existing ? {} : { createdAt: now }),
  };

  await setDocument(COL, id, docData);
  return { id, ...docData };
};

export const updateClassConfig = async (classLevel, academicYear, updates, schoolId) => {
  const existing = await findClassConfig(classLevel, academicYear, schoolId);
  if (!existing) throw new Error(`Class config not found: ${classLevel} ${academicYear}`);

  // schoolId is immutable and must not be changed through an update payload.
  const { schoolId: _ignored, ...safeUpdates } = updates || {};
  await updateDocument(COL, existing.id, { ...safeUpdates, updatedAt: new Date().toISOString() });
  return safeGet(COL, existing.id);
};

export const deleteClassConfig = async (classLevel, academicYear, schoolId) => {
  const existing = await findClassConfig(classLevel, academicYear, schoolId);
  if (!existing) return null;
  return deleteDocument(COL, existing.id);
};

/** Convenience: resolve the stored assessment mode for a class (or null). */
export const getClassAssessmentMode = async (classLevel, academicYear, schoolId) => {
  const cfg = await getClassConfig(classLevel, academicYear, schoolId);
  return cfg && cfg.assessmentMode ? cfg.assessmentMode : null;
};
