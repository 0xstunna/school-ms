/**
 * SUBJECT SERVICE — `subjects` collection
 * ======================================
 *
 * Manages the school's subject catalogue. The catalogue ships EMPTY — no
 * built-in subjects, subject codes, or paper codes. Admin adds subjects and
 * papers via UI or CSV import with preview/validation.
 *
 * Subject level determines whether paper-level fields are relevant:
 *   - UCE (S1–S4): no papers, no maxMark, no weights. Grading is via CA/exam
 *     only (NLSC) or aggregated marks (LEGACY).
 *   - UACE (S5–S6): papers, maxMark, weights, category, principal/subsidiary.
 *
 * Document shape:
 * {
 *   type: 'subject',
 *   name: string,               // e.g. "Mathematics"
 *   code: string,               // e.g. "0123" or "MATHEMATICS"
 *   level: string,              // 'UCE' | 'UACE'
 *   category: string,           // 'compulsory' | 'optional' | 'principal' | 'subsidiary'
 *   applicableClasses: string[], // e.g. ['S1', 'S2', 'S3', 'S4']
 *   outOf: number,              // total marks across all papers (default 100)
 *   active: boolean,            // whether the subject is active/visible
 *   papers?: Paper[],           // only when level === 'UACE':
 *     { number, code, name, maxMark, weight, practical }
 *   createdAt, updatedAt
 * }
 *
 * Paper entry within a subject (UCE subjects need no papers).
 * @typedef {object} Paper
 * @property {number} number     // paper number (1, 2, 3 …)
 * @property {string} code       // UNEB paper code (e.g. '0123')
 * @property {string} name       // descriptive paper name
 * @property {number} maxMark    // maximum marks for this paper
 * @property {number} weight     // weight fraction (of the final subject score)
 * @property {boolean} practical // whether this is a practical paper
 */

import {
  safeGet, setDocument, updateDocument, deleteDocument, generateId, db,
} from './firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

const COL = 'subjects';

/** All class levels. */
export const CLASS_LEVELS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

/** Subject category values. */
export const SUBJECT_CATEGORIES = {
  COMPULSORY: 'compulsory',
  OPTIONAL: 'optional',
  PRINCIPAL: 'principal',
  SUBSIDIARY: 'subsidiary',
};

/** Subject level values. */
export const SUBJECT_LEVELS = {
  UCE: 'UCE',   // S1–S4 (Lower Secondary / NLSC)
  UACE: 'UACE', // S5–S6 (Advanced Level)
};

/** Default outOf value for new subjects. */
export const DEFAULT_OUT_OF = 100;

/** Default subject active state. */
export const DEFAULT_ACTIVE = true;

/** Default subject level for new subjects (S1–S4 / NLSC). */
export const DEFAULT_LEVEL = 'UCE';

/** Default UACE subject category (principal by default). */
export const DEFAULT_CATEGORY = 'principal';

/** Seeded empty subject catalogue — no built-in subjects, codes, or paper codes. */
export const EMPTY_CATALOGUE = [];

async function listOwnedSubjects(schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to read subjects.');
  }

  const snap = await getDocs(
    query(collection(db, COL), where('schoolId', '==', schoolId))
  );

  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function getOwnedSubject(id, schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to access a subject.');
  }

  const subject = await safeGet(COL, id);

  if (!subject || subject.schoolId !== schoolId) {
    throw new Error('Subject not found in the active school.');
  }

  return subject;
}

/**
 * Create a new subject document.
 * UCE-level subjects automatically have no papers array.
 * UACE-level subjects should include a papers array and category.
 *
 * @param {object} data
 * @param {string} data.name             // subject name
 * @param {string} data.code             // subject code
 * @param {string} [data.level='UCE']    // 'UCE' or 'UACE'
 * @param {string} [data.category='principal']  // 'compulsory' | 'optional' | 'principal' | 'subsidiary'
 * @param {string[]} [data.applicableClasses=[]] // which class levels
 * @param {number} [data.outOf=100]     // total marks
 * @param {boolean} [data.active=true]  // whether subject is active
 * @param {object[]} [data.papers]      // only when level === 'UACE':
 *   { number, code, name, maxMark, weight, practical }
 * @returns {{ id, ...data }} the created subject doc
 */
export const createSubject = async (data) => {
  if (!data.schoolId) {
    throw new Error('schoolId is required to create a subject.');
  }

  const name       = data.name?.trim();
  const code       = (data.code || '').trim().toUpperCase();
  const level      = data.level || DEFAULT_LEVEL;
  const category   = data.category || DEFAULT_CATEGORY;
  const classes    = data.applicableClasses || [];
  const outOf      = Number(data.outOf) || DEFAULT_OUT_OF;
  const active     = data.active !== false; // default true
  const papers     = data.papers || (level === 'UACE' ? [] : undefined);

  if (!name) throw new Error('Subject name is required.');

  // reject duplicate names (case-insensitive) within the active school only
  const all = await listOwnedSubjects(data.schoolId);
  if (all.find((s) => s.name?.toLowerCase() === name.toLowerCase()))
    throw new Error('A subject with this name already exists.');

  const id = generateId('subject');

  const docData = {
    type:        'subject',
    schoolId:    data.schoolId,             // tenant identity — immutable
    name,
    code,
    level,
    category,
    applicableClasses: classes,
    outOf,
    active,
    ...(papers !== undefined ? { papers } : {}), // only set papers when level===UACE
    createdAt:   new Date().toISOString(),
    updatedAt:   new Date().toISOString(),
  };

  await setDocument(COL, id, docData);
  return { id, ...docData };
};

/** Update a subject document. */
export const updateSubject = async (id, updates, schoolId) => {
  await getOwnedSubject(id, schoolId);

  // schoolId is immutable and must not be changed through an update payload.
  const { schoolId: _ignored, ...safeUpdates } = updates || {};
  const now = new Date().toISOString();
  const docData = {
    ...safeUpdates,
    updatedAt: now,
  };
  await updateDocument(COL, id, docData);
  return safeGet(COL, id);
};

/** Get all subjects, optionally filtered by classLevel. */
export const getSubjects = async (filters = {}) => {
  const { schoolId } = filters;
  let results = await listOwnedSubjects(schoolId);
  if (filters.classLevel)
    results = results.filter((s) => s.applicableClasses?.includes(filters.classLevel));
  // sort by name
  return results.sort((a, b) => a.name?.localeCompare(b.name || '') || 0);
};

/** Get a single subject by ID. */
export const getSubjectById = async (id, schoolId) => {
  if (!schoolId) {
    throw new Error('schoolId is required to access a subject.');
  }

  const subject = await safeGet(COL, id);

  if (!subject || subject.schoolId !== schoolId) {
    return null;
  }

  return subject;
};

/** Delete a subject document. */
export const deleteSubject = async (id, schoolId) => {
  await getOwnedSubject(id, schoolId);
  return deleteDocument(COL, id);
};

/** Check whether a subject code is already in use (case-insensitive). */
export const subjectCodeInUse = async (code, schoolId) => {
  const codeUpper = (code || '').trim().toUpperCase();
  const all = await listOwnedSubjects(schoolId);
  return all.some((s) => String(s.code || '').trim().toUpperCase() === codeUpper);
};

/** Check whether a subject name is already in use (case-insensitive). */
export const subjectNameInUse = async (name, schoolId) => {
  const nameLower = (name || '').trim().toLowerCase();
  const all = await listOwnedSubjects(schoolId);
  return all.some((s) => String(s.name || '').toLowerCase() === nameLower);
};

/** List all class levels. */
export const listClassLevels = () => CLASS_LEVELS.list ? CLASS_LEVELS : [];

/** List all subject categories. */
export const listSubjectCategories = () => SUBJECT_CATEGORIES;

/** List all subject levels. */
export const listSubjectLevels = () => SUBJECT_LEVELS;