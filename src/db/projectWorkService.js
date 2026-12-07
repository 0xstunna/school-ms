/**
 * PROJECT WORK SERVICE — `projectWork` collection
 * ===============================================
 *
 * New curriculum project work records, shown as a stand-alone line on the NLSC
 * report card and transcript view, separate from subject grades.
 *
 * Document shape:
 * {
 *   type: 'project_work',
 *   schoolId,             // tenant identity — immutable
 *   id: 'pw_<generated>',
 *   studentId,            // references students.id
 *   year,                 // academic year string
 *   title,                // project title
 *   subjectOrArea,        // subject or learning area
 *   achievementLevel,     // 'A' | 'B' | 'C' | 'D' | 'E' (same bands as subject grades)
 *   assessorId,           // staff/user who assessed
 *   notes,                // free text
 *   createdAt, updatedAt
 * }
 */

import {
  safeGet, setDocument, updateDocument, deleteDocument, generateId, db,
} from './firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

const COL = 'projectWork';

export const ACHIEVEMENT_LEVELS = ['A', 'B', 'C', 'D', 'E'];

async function listOwnedProjectWork(schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to read project work.');
  }

  const snap = await getDocs(
    query(collection(db, COL), where('schoolId', '==', schoolId))
  );

  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function getOwnedProjectWork(id, schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to access project work.');
  }

  const record = await safeGet(COL, id);

  if (!record || record.schoolId !== schoolId) {
    throw new Error('Project work record not found in the active school.');
  }

  return record;
}

/** List project work, optionally filtered by studentId and/or year. */
export const getProjectWork = async (filters = {}) => {
  const { schoolId } = filters;
  let results = await listOwnedProjectWork(schoolId);
  if (filters.studentId) results = results.filter((p) => p.studentId === filters.studentId);
  if (filters.year)        results = results.filter((p) => p.year === filters.year);
  return results.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
};

export const getProjectWorkById = async (id, schoolId) => {
  if (!schoolId) {
    throw new Error('schoolId is required to access project work.');
  }

  const record = await safeGet(COL, id);

  if (!record || record.schoolId !== schoolId) {
    return null;
  }

  return record;
};

/**
 * Create a project work record. The ID embeds a fresh random suffix, so every
 * save is a new record.
 */
export const saveProjectWork = async (data) => {
  if (!data.schoolId) {
    throw new Error('schoolId is required to save project work.');
  }

  const id = `pw_${data.studentId}_${data.year}_${generateId('pw').slice(-8)}`;
  const now = new Date().toISOString();

  const docData = {
    type:            'project_work',
    schoolId:        data.schoolId,        // tenant identity — immutable
    studentId:       data.studentId,
    year:            data.year,
    title:           data.title.trim(),
    subjectOrArea:   data.subjectOrArea || '',
    achievementLevel: data.achievementLevel || 'E',
    assessorId:      data.assessorId || '',
    notes:           data.notes || '',
    createdAt:       now,
    updatedAt:       now,
  };

  await setDocument(COL, id, docData);
  return { id, ...docData };
};

export const updateProjectWork = async (id, updates, schoolId) => {
  await getOwnedProjectWork(id, schoolId);

  // schoolId is immutable and must not be changed through an update payload.
  const { schoolId: _ignored, ...safeUpdates } = updates || {};
  await updateDocument(COL, id, { ...safeUpdates, updatedAt: new Date().toISOString() });
  return safeGet(COL, id);
};

export const deleteProjectWork = async (id, schoolId) => {
  await getOwnedProjectWork(id, schoolId);
  return deleteDocument(COL, id);
};

/** All project work for one student across all years. */
export const getProjectWorkForStudent = async (studentId, schoolId) =>
  getProjectWork({ schoolId, studentId });
