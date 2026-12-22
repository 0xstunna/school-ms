import assert from 'node:assert/strict';
import { buildSubjectPerformance } from '../learnerInsightsService.js';

const exams = [
  { id: 'e1', subjectName: 'Mathematics', subjectId: 'math', name: 'CAT', examType: 'CAT', outOf: 50 },
  { id: 'e2', subjectName: 'Mathematics', subjectId: 'math', name: 'Final', examType: 'Final', outOf: 100 },
  { id: 'e3', subjectName: 'English', subjectId: 'eng', name: 'Final', examType: 'Final', outOf: 100 },
];

const resultsByExam = {
  e1: [{ studentId: 's1', marks: 40, outOf: 50 }],
  e2: [{ studentId: 's1', marks: 80, outOf: 100 }],
  e3: [],
};

const subjects = buildSubjectPerformance(exams, resultsByExam, 's1');

assert.equal(subjects.length, 2);
const math = subjects.find((subject) => subject.subjectName === 'Mathematics');
assert.equal(math.assessmentCount, 2);
assert.equal(math.averagePercentage, 80);
assert.equal(math.missingAssessmentCount, 0);

const english = subjects.find((subject) => subject.subjectName === 'English');
assert.equal(english.assessmentCount, 0);
assert.equal(english.averagePercentage, null);
assert.equal(english.missingAssessmentCount, 1);

console.log('PASS: Learner subject percentages preserve raw assessment coverage');
console.log('PASS: Learner missing assessments are identified without risk labels');
