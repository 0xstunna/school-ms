import { getExams, getResultsForExam } from '../db/examService.js';
import { getStudents } from '../db/studentService.js';

function roundPercentage(value) {
  return Math.round(value * 10) / 10;
}

export function buildSubjectPerformance(exams, resultsByExam, studentId) {
  const subjectMap = new Map();

  for (const exam of exams) {
    const subjectName = exam.subjectName || exam.subjectId || 'Unknown subject';
    if (!subjectMap.has(subjectName)) {
      subjectMap.set(subjectName, { subjectName, assessments: [], missing: [] });
    }

    const subject = subjectMap.get(subjectName);
    const result = (resultsByExam[exam.id] || []).find((item) => item.studentId === studentId);
    if (!result) {
      subject.missing.push({ examId: exam.id, examName: exam.name || 'Unnamed assessment', examType: exam.examType || '' });
      continue;
    }

    const outOf = Number(result.outOf || exam.outOf || 0);
    const marks = Number(result.marks);
    if (outOf > 0 && Number.isFinite(marks)) {
      subject.assessments.push({
        examId: exam.id,
        examName: exam.name || 'Unnamed assessment',
        examType: exam.examType || '',
        marks,
        outOf,
        percentage: roundPercentage((marks / outOf) * 100),
      });
    } else {
      subject.missing.push({ examId: exam.id, examName: exam.name || 'Unnamed assessment', examType: exam.examType || '' });
    }
  }

  return [...subjectMap.values()].map((subject) => {
    const percentages = subject.assessments.map((assessment) => assessment.percentage);
    const averagePercentage = percentages.length
      ? roundPercentage(percentages.reduce((total, value) => total + value, 0) / percentages.length)
      : null;

    return {
      subjectName: subject.subjectName,
      averagePercentage,
      assessmentCount: subject.assessments.length,
      missingAssessmentCount: subject.missing.length,
      assessments: subject.assessments,
      missing: subject.missing,
    };
  }).sort((a, b) => a.subjectName.localeCompare(b.subjectName));
}

export async function getLearnerInsights({ schoolId, studentId, academicYear, term }) {
  if (!schoolId) throw new Error('schoolId is required to read learner insights.');
  if (!studentId) throw new Error('studentId is required to read learner insights.');
  if (!academicYear) throw new Error('academicYear is required to read learner insights.');
  if (!term) throw new Error('term is required to read learner insights.');

  const students = await getStudents({ schoolId, status: 'active' });
  const student = students.find((item) => item.id === studentId);
  if (!student) throw new Error('Learner not found in the active school.');

  const exams = await getExams({ schoolId, academicYear, term });
  const resultArrays = await Promise.all(
    exams.map((exam) => getResultsForExam(exam.id, schoolId)),
  );
  const resultsByExam = {};
  exams.forEach((exam, index) => {
    resultsByExam[exam.id] = resultArrays[index] || [];
  });

  const subjects = buildSubjectPerformance(exams, resultsByExam, studentId);
  const missingAssessments = subjects.flatMap((subject) =>
    subject.missing.map((item) => ({ subjectName: subject.subjectName, ...item })),
  );

  return {
    student: {
      id: student.id,
      fullName: student.fullName,
      schoolpayCode: student.schoolpayCode || '',
      classLevel: student.classLevel || '',
      stream: student.stream || '',
    },
    academicYear,
    term,
    subjects,
    missingAssessments,
  };
}

export async function getLearnerLongitudinalInsights({ schoolId, studentId, academicYear, terms }) {
  if (!schoolId) throw new Error('schoolId is required to read longitudinal learner insights.');
  if (!studentId) throw new Error('studentId is required to read longitudinal learner insights.');
  if (!academicYear) throw new Error('academicYear is required to read longitudinal learner insights.');

  const selectedTerms = Array.isArray(terms) && terms.length ? terms : ['Term 1', 'Term 2', 'Term 3'];
  const periods = await Promise.all(
    selectedTerms.map((term) => getLearnerInsights({ schoolId, studentId, academicYear, term })),
  );
  const subjectNames = new Set();
  periods.forEach((period) => period.subjects.forEach((subject) => subjectNames.add(subject.subjectName)));

  return {
    student: periods[0]?.student || null,
    academicYear,
    periods,
    longitudinalSubjects: [...subjectNames].sort().map((subjectName) => ({
      subjectName,
      periods: periods.map((period) => {
        const subject = period.subjects.find((item) => item.subjectName === subjectName);
        return {
          term: period.term,
          averagePercentage: subject?.averagePercentage ?? null,
          assessmentCount: subject?.assessmentCount ?? 0,
          missingAssessmentCount: subject?.missingAssessmentCount ?? 0,
        };
      }),
    })),
  };
}
