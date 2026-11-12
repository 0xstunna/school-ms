import { getAllDocs, safeGet, setDocument, updateDocument, deleteDocument, generateId } from './firebase.js';

const COL = 'students';

export const getStudents = async (filters = {}) => {
  let results = await getAllDocs(COL);
  if (filters.classLevel)  results = results.filter((s) => s.classLevel  === filters.classLevel);
  if (filters.stream)      results = results.filter((s) => s.stream      === filters.stream);
  if (filters.classStream) results = results.filter((s) => s.classStream === filters.classStream);
  if (filters.status)      results = results.filter((s) => s.status      === filters.status);
  if (filters.curriculum)  results = results.filter((s) => s.curriculum  === filters.curriculum);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(
      (s) =>
        s.fullName?.toLowerCase().includes(q) ||
        s.referenceId?.toLowerCase().includes(q) ||
        s.schoolpayCode?.toLowerCase().includes(q) ||
        s.curriculum?.toLowerCase().includes(q)
    );
  }
  return results.sort((a, b) => a.fullName?.localeCompare(b.fullName || '') || 0);
};

export const getStudentById = async (id) => safeGet(COL, id);

export const getStudentBySchoolpayCode = async (code) => {
  if (!code) return null;
  return safeGet(COL, String(code).trim());
};

export const createStudent = async (data) => {
  const schoolpayCode = (data.schoolpayCode || '').trim();
  if (!schoolpayCode) throw new Error('SchoolPay Code is required.');

  const all = await getAllDocs(COL);
  if (all.find((s) => String(s.schoolpayCode || '').trim() === schoolpayCode))
    throw new Error(`A student with SchoolPay code ${schoolpayCode} already exists.`);

  const today = new Date().toISOString().split('T')[0];

  // Students are identified by SchoolPay Code, which is also the Firestore doc ID
  // so re-imports are idempotent. Existing doc IDs are never changed.
  const id      = schoolpayCode;
  const source  = 'schoolpay';

  const docData = {
    type:                 'student',
    schoolpayCode,
    source,
    fullName:             data.fullName.trim(),
    dateOfBirth:          data.dateOfBirth          || '',
    gender:               data.gender               || '',
    classLevel:           data.classLevel,
    stream:               data.stream,
    classStream:          `${data.classLevel}${data.stream}`,
    guardianName:         data.guardianName         || '',
    guardianPhone:        data.guardianPhone        || '',
    guardianRelationship: data.guardianRelationship || '',
    status:               'active',
    enrollmentDate:       data.enrollmentDate       || today,
    notes:                data.notes               || '',
    // New curriculum support — optional, backward-compatible
    curriculum:           data.curriculum           || '',
    referenceId:          data.referenceId          || '',
  };

  await setDocument(COL, id, docData);
  return { id, ...docData };
};

export const updateStudent = async (id, updates) => {
  const existing = await safeGet(COL, id);
  if (!existing) throw new Error('Student not found.');

  const classLevel = updates.classLevel || existing.classLevel;
  const stream     = updates.stream     || existing.stream;

  const payload = {
    ...updates,
    classLevel,
    stream,
    classStream: `${classLevel}${stream}`,
    schoolpayCode: existing.schoolpayCode || '',
    source:        existing.source || 'manual',
    curriculum: updates.curriculum !== undefined ? updates.curriculum : existing.curriculum || '',
    referenceId: updates.referenceId !== undefined ? updates.referenceId : existing.referenceId || '',
  };
  // admissionNumber is no longer stored; strip it if present in updates.
  delete payload.admissionNumber;
  await updateDocument(COL, id, payload);
  return { ...existing, ...payload, id };
};

export const deleteStudent = async (id) => deleteDocument(COL, id);

export const getStudentCount = async () => {
  const all = await getAllDocs(COL);
  return all.filter((s) => s.status === 'active').length;
};

/**
 * Read-only diagnostic: students missing a SchoolPay Code.
 * Used before admission number is removed, so every student can be identified
 * by SchoolPay Code. Accepts an optional `students` list for testing; otherwise
 * reads all students. Does not modify any data.
 */
export const getStudentsWithoutSchoolpayCode = async (students = null) => {
  const all = students ?? (await getAllDocs(COL));
  return all.filter((s) => !s.schoolpayCode || String(s.schoolpayCode).trim() === '');
};
