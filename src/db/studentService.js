import { db, collection, query, where, getDocs, safeGet, setDocument, updateDocument, deleteDocument } from './firebase.js';

const COL = 'students';

export const getStudents = async (filters = {}) => {
  const { schoolId } = filters;
  if (!schoolId) throw new Error('schoolId is required to read students.');
  const snap = await getDocs(query(collection(db, COL), where('schoolId', '==', schoolId)));
  let results = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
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

export const getStudentById = async (id, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to access a student.');
  const student = await safeGet(COL, id);
  return student?.schoolId === schoolId ? student : null;
};

export const getStudentBySchoolpayCode = async (code, schoolId) => {
  if (!code) return null;
  if (!schoolId) throw new Error('schoolId is required to access a student.');
  const student = await safeGet(COL, String(code).trim());
  return student?.schoolId === schoolId ? student : null;
};

export const createStudent = async (data) => {
  if (!data.schoolId) throw new Error('schoolId is required to create a student.');
  const schoolpayCode = (data.schoolpayCode || '').trim();
  if (!schoolpayCode) throw new Error('SchoolPay Code is required.');

  const snap = await getDocs(
    query(collection(db, COL), where('schoolId', '==', data.schoolId))
  );
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (all.find((s) => String(s.schoolpayCode || '').trim() === schoolpayCode))
    throw new Error(`A student with SchoolPay code ${schoolpayCode} already exists.`);

  const today = new Date().toISOString().split('T')[0];

  // Students are identified by SchoolPay Code, which is also the Firestore doc ID
  // so re-imports are idempotent. Existing doc IDs are never changed.
  const id      = schoolpayCode;
  const source  = 'schoolpay';

  const docData = {
    type:                 'student',
    schoolId:             data.schoolId,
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

export const updateStudent = async (id, updates, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to update a student.');
  const existing = await safeGet(COL, id);
  if (!existing || existing.schoolId !== schoolId) throw new Error('Student not found in the active school.');
  const { schoolId: _ignored, ...safeUpdates } = updates || {};

  const classLevel = updates.classLevel || existing.classLevel;
  const stream     = updates.stream     || existing.stream;

  const payload = {
    ...safeUpdates,
    schoolId,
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

export const deleteStudent = async (id, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to delete a student.');
  const existing = await safeGet(COL, id);
  if (!existing || existing.schoolId !== schoolId) throw new Error('Student not found in the active school.');
  return deleteDocument(COL, id);
};

export const getStudentCount = async (schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to count students.');
  const snap = await getDocs(query(collection(db, COL), where('schoolId', '==', schoolId)));
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return all.filter((s) => s.status === 'active').length;
};

/**
 * Read-only diagnostic: students missing a SchoolPay Code.
 * Used before admission number is removed, so every student can be identified
 * by SchoolPay Code. Accepts an optional `students` list for testing; otherwise
 * reads all students. Does not modify any data.
 */
export const getStudentsWithoutSchoolpayCode = async (students = null, schoolId) => {
  if (students === null) {
    if (!schoolId) throw new Error('schoolId is required to read students.');
    const snap = await getDocs(query(collection(db, COL), where('schoolId', '==', schoolId)));
    students = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  const all = students;
  return all.filter((s) => !s.schoolpayCode || String(s.schoolpayCode).trim() === '');
};
