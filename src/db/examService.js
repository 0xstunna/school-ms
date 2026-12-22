import { db, collection, query, where, getDocs, safeGet, setDocument, deleteDocument, generateId } from './firebase.js';
import { getGrade } from '../utils/grading.js';
import { getPortfolio } from './portfolioService.js';

const COL_EXAMS   = 'exams';
const COL_RESULTS = 'exam_results';

export const getExams = async (filters = {}) => {
  const { schoolId } = filters;
  if (!schoolId) throw new Error('schoolId is required to read exams.');
  const snap = await getDocs(query(collection(db, COL_EXAMS), where('schoolId', '==', schoolId)));
  let results = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (filters.classLevel)   results = results.filter((e) => e.classLevel   === filters.classLevel);
  if (filters.academicYear) results = results.filter((e) => e.academicYear === filters.academicYear);
  if (filters.term)         results = results.filter((e) => e.term         === filters.term);
  if (filters.classStream)  results = results.filter(
    (e) => e.classStream === filters.classStream || e.classStream === 'all'
  );
  return results.sort((a, b) => b.date?.localeCompare(a.date || '') || 0);
};

export const getExamById = async (id, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to access an exam.');
  const exam = await safeGet(COL_EXAMS, id);
  return exam?.schoolId === schoolId ? exam : null;
};

export const createExam = async (data, createdBy) => {
  if (!data.schoolId) throw new Error('schoolId is required to create an exam.');
  const id      = generateId('exam');
  const today   = new Date().toISOString().split('T')[0];
  const docData = {
    type:         'exam',
    schoolId:     data.schoolId,
    name:         data.name.trim(),
    examType:     data.examType,
    classLevel:   data.classLevel,
    classStream:  data.classStream  || 'all',
    subjectId:    data.subjectId,
    subjectName:  data.subjectName  || '',
    academicYear: data.academicYear,
    term:         data.term,
    date:         data.date         || today,
    outOf:        Number(data.outOf) || 100,
    createdBy,
  };
  await setDocument(COL_EXAMS, id, docData);
  return { id, ...docData };
};

export const deleteExam = async (id, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to delete an exam.');
  const exam = await safeGet(COL_EXAMS, id);
  if (!exam || exam.schoolId !== schoolId) throw new Error('Exam not found in the active school.');
  return deleteDocument(COL_EXAMS, id);
};

// ── Results ───────────────────────────────────────────────────────────────────

export const getResultsForExam = async (examId, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to read exam results.');
  const snap = await getDocs(
    query(collection(db, COL_RESULTS), where('schoolId', '==', schoolId), where('examId', '==', examId))
  );
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return all.filter((r) => r.examId === examId);
};

export const getResultsForStudent = async (studentId, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to read exam results.');
  const snap = await getDocs(
    query(collection(db, COL_RESULTS), where('schoolId', '==', schoolId), where('studentId', '==', studentId))
  );
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return all.filter((r) => r.studentId === studentId);
};

export const saveResult = async (examId, studentId, marks, outOf, recordedBy, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to save exam results.');
  const exam = await safeGet(COL_EXAMS, examId);
  if (!exam || exam.schoolId !== schoolId) throw new Error('Exam not found in the active school.');
  // Deterministic ID: one result per student per exam — saving twice overwrites
  const id         = `result_${examId}_${studentId}`;
  const existing   = await safeGet(COL_RESULTS, id);
  const percentage = outOf > 0 ? Math.min(100, Math.round((marks / outOf) * 100)) : 0;
  const gradeInfo  = getGrade(percentage);

  const docData = {
    type:       'exam_result',
    schoolId,
    examId,
    studentId,
    marks:      Number(marks),
    outOf:      Number(outOf),
    percentage,
    grade:      gradeInfo.grade,
    points:     gradeInfo.points,
    remarks:    gradeInfo.remarks,
    recordedBy,
  };

  await setDocument(COL_RESULTS, id, docData);
  return { id, ...docData };
};

export const bulkSaveResults = async (examId, results, outOf, recordedBy, schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to save exam results.');
  // Determine academicYear from the exam document
  const examDoc = await safeGet(COL_EXAMS, examId);
  const academicYear = examDoc?.academicYear || new Date().getFullYear();

  // Gate: every student must have a portfolio before marks can be saved
  const missing = [];
  for (const r of results) {
    const portfolio = await getPortfolio(r.studentId, academicYear, schoolId);
    if (!portfolio) missing.push(r.studentId);
  }
  if (missing.length > 0) {
    throw new Error(
      `Portfolio required before marks entry. Missing portfolios for: ${missing.join(', ')}`
    );
  }

  return Promise.all(results.map((r) => saveResult(examId, r.studentId, r.marks, outOf, recordedBy, schoolId)));
};
