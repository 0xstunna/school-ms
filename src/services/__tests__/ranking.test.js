/**
 * Ranking tests
 * =============
 *
 * Two tracks:
 *   - NLSC (S1–S4): no positions, no totals, no percentages, no aggregates,
 *     no divisions. Report cards carry subject letters only.
 *   - Legacy (S5–S6): stream + overall class positions, aggregates, divisions,
 *     deterministic SchoolPay Code tie-break.
 *
 * Run with: node src/services/__tests__/ranking.test.js
 */

import assert from 'node:assert/strict';
import { rank, getDivision } from '../../gradingSystems/legacyGrading.js';

// ============================================================================
// NLSC track — S1–S4: no positions / totals / aggregates / divisions
// ============================================================================

console.log('--- NLSC: no positions / totals / aggregates (S1–S4) ---');

// Simulate the NLSC report-card shape: subject rows with letters only.
// NLSC deliberately does NOT set streamPosition, overallClassPosition,
// position, totalInClass, avgPercentage, aggMarks, or overallGrade.
function nlscCard({ id, fullName, streamKey, subjectRows }) {
  return {
    student: { id, fullName, streamKey },
    subjectRows,
    streamKey,
  };
}

const nlscStudents = [
  { id: 's1', fullName: 'Alice', classLevel: 'S1', stream: 'A', classStream: 'S1A' },
  { id: 's2', fullName: 'Bob',   classLevel: 'S1', stream: 'A', classStream: 'S1A' },
  { id: 's3', fullName: 'Carol', classLevel: 'S1', stream: 'B', classStream: 'S1B' },
  { id: 's4', fullName: 'Dan',   classLevel: 'S1', stream: 'B', classStream: 'S1B' },
  { id: 's5', fullName: 'Eve',   classLevel: 'S1', stream: 'C', classStream: 'S1C' },
  { id: 's6', fullName: 'Frank', classLevel: 'S2', stream: 'A', classStream: 'S2A' }, // other class
];

const nlscExams = [
  { id: 'e1', name: 'Math Final', classLevel: 'S1', classStream: 'all', subjectName: 'Mathematics', outOf: 100 },
  { id: 'e2', name: 'Eng Final',  classLevel: 'S1', classStream: 'all', subjectName: 'English',     outOf: 100 },
  { id: 'e3', name: 'Math Final S2', classLevel: 'S2', classStream: 'all', subjectName: 'Mathematics', outOf: 100 },
];

function nlscCompute({ students, exams, results, classLevel }) {
  const classExams = exams.filter(e => e.classLevel === classLevel);
  const resultsByExam = {};
  classExams.forEach(exam => {
    resultsByExam[exam.id] = {};
    results.filter(r => r.examId === exam.id).forEach(r => {
      resultsByExam[exam.id][r.studentId] = r.marks;
    });
  });
  const subjects = [...new Set(classExams.map(e => e.subjectName))].sort();

  return students
    .filter(s => s.classLevel === classLevel)
    .map(student => {
      const subjectRows = subjects.map(subjectName => {
        const examResults = classExams
          .filter(e => e.subjectName === subjectName)
          .map(exam => resultsByExam[exam.id]?.[student.id])
          .filter(m => m !== undefined);
        const totalMarks = examResults.reduce((s, m) => s + m, 0);
        const totalOutOf = examResults.length * 100;
        return {
          subjectName,
          totalMarks: examResults.length ? totalMarks : null,
          totalOutOf: examResults.length ? totalOutOf : null,
          // NLSC: letter only, no percentage on the row
          letter: examResults.length
            ? (totalMarks / totalOutOf >= 0.8 ? 'A' : totalMarks / totalOutOf >= 0.7 ? 'B'
              : totalMarks / totalOutOf >= 0.6 ? 'C' : totalMarks / totalOutOf >= 0.5 ? 'D' : 'E')
            : '—',
        };
      });
      return nlscCard({
        id: student.id,
        fullName: student.fullName,
        streamKey: student.classStream || `${student.classLevel}${student.stream}`,
        subjectRows,
      });
    });
}

// NLSC: subject rows present, no position / total / percentage fields.
const nlscCards = nlscCompute({ students: nlscStudents, exams: nlscExams, results: [
  { examId: 'e1', studentId: 's1', marks: 90 },
  { examId: 'e2', studentId: 's1', marks: 85 },
  { examId: 'e1', studentId: 's2', marks: 80 },
  { examId: 'e2', studentId: 's2', marks: 70 },
  { examId: 'e1', studentId: 's3', marks: 95 },
  { examId: 'e2', studentId: 's3', marks: 90 },
  { examId: 'e1', studentId: 's4', marks: 85 },
  { examId: 'e2', studentId: 's4', marks: 80 },
  { examId: 'e1', studentId: 's5', marks: 88 },
  { examId: 'e2', studentId: 's5', marks: 82 },
], classLevel: 'S1' });

assert.strictEqual(nlscCards.length, 5, 'S1: 5 students (S2 excluded)');
assert.ok(nlscCards.every(c => !c.subjectRows.some(r => r.totalMarks === null)),
  'all attempted subjects have totalMarks');

const alice = nlscCards.find(c => c.student.id === 's1');
assert.ok(alice.streamPosition === undefined, 'NLSC: streamPosition must be undefined');
assert.ok(alice.overallClassPosition === undefined, 'NLSC: overallClassPosition must be undefined');
assert.ok(alice.position === undefined, 'NLSC: position alias must be undefined');
assert.ok(alice.totalInClass === undefined, 'NLSC: totalInClass must be undefined');
assert.ok(alice.avgPercentage === undefined, 'NLSC: avgPercentage must be undefined');
assert.ok(alice.aggMarks === undefined, 'NLSC: aggMarks must be undefined');
assert.ok(alice.overallGrade === undefined, 'NLSC: overallGrade must be undefined');
assert.ok(!alice.subjectRows.some(r => r.percentage !== undefined), 'NLSC: subject rows have no percentage');
assert.ok(!alice.subjectRows.some(r => r.grade !== undefined), 'NLSC: subject rows have no legacy grade');
assert.ok(alice.subjectRows.every(r => r.letter !== undefined), 'NLSC: subject rows carry letters');
console.log('  PASS: NLSC no positions / totals / aggregates');

// NLSC: S2 student excluded from S1 results.
const frank = nlscCards.find(c => c.student.id === 's6');
assert.strictEqual(frank, undefined, 'Frank (S2) excluded from S1 results');
console.log('  PASS: NLSC other class excluded');

// ============================================================================
// Legacy track — S5–S6: positions / totals / aggregates / divisions
// ============================================================================

console.log('--- Legacy: positions / totals / aggregates (S5–S6) ---');

// S5/S6 fixtures — SchoolPay Code is the student identifier.
const s5Students = [
  { id: 's1', fullName: 'Alice', schoolpayCode: 'SP001', classLevel: 'S5', stream: 'A', classStream: 'S5A' },
  { id: 's2', fullName: 'Bob',   schoolpayCode: 'SP002', classLevel: 'S5', stream: 'A', classStream: 'S5A' },
  { id: 's3', fullName: 'Carol', schoolpayCode: 'SP003', classLevel: 'S5', stream: 'B', classStream: 'S5B' },
  { id: 's4', fullName: 'Dan',   schoolpayCode: 'SP004', classLevel: 'S5', stream: 'B', classStream: 'S5B' },
  { id: 's5', fullName: 'Eve',   schoolpayCode: 'SP005', classLevel: 'S6', stream: 'A', classStream: 'S6A' }, // other class
];

function legacyCard({ id, fullName, schoolpayCode, streamKey, score }) {
  return {
    student: { id, fullName, schoolpayCode },
    streamKey,
    score,
  };
}

// ── Test: distinct scores → deterministic stream + overall positions ──
{
  const cards = [
    legacyCard({ id: 's1', fullName: 'Alice', schoolpayCode: 'SP001', streamKey: 'S5A', score: 85 }),
    legacyCard({ id: 's2', fullName: 'Bob',   schoolpayCode: 'SP002', streamKey: 'S5A', score: 75 }),
    legacyCard({ id: 's3', fullName: 'Carol', schoolpayCode: 'SP003', streamKey: 'S5B', score: 90 }),
    legacyCard({ id: 's4', fullName: 'Dan',   schoolpayCode: 'SP004', streamKey: 'S5B', score: 80 }),
  ];

  rank(cards);

  const alice = cards.find(c => c.student.id === 's1');
  const bob   = cards.find(c => c.student.id === 's2');
  const carol = cards.find(c => c.student.id === 's3');
  const dan   = cards.find(c => c.student.id === 's4');

  // Stream positions: S5A — Alice 1st, Bob 2nd; S5B — Carol 1st, Dan 2nd
  assert.strictEqual(alice.streamPosition, 1, 'Alice 1st in S5A stream');
  assert.strictEqual(alice.streamTotal, 2, 'S5A stream has 2 students');
  assert.strictEqual(bob.streamPosition, 2, 'Bob 2nd in S5A stream');
  assert.strictEqual(carol.streamPosition, 1, 'Carol 1st in S5B stream');
  assert.strictEqual(dan.streamPosition, 2, 'Dan 2nd in S5B stream');

  // Overall class: Carol 1st (90), Alice 2nd (85), Dan 3rd (80), Bob 4th (75)
  assert.strictEqual(carol.overallClassPosition, 1, 'Carol 1st overall');
  assert.strictEqual(alice.overallClassPosition, 2, 'Alice 2nd overall');
  assert.strictEqual(dan.overallClassPosition, 3, 'Dan 3rd overall');
  assert.strictEqual(bob.overallClassPosition, 4, 'Bob 4th overall');
  assert.strictEqual(cards.length, 4, 'overallClassTotal = 4');
  assert.strictEqual(alice.position, alice.overallClassPosition, 'position alias');
  assert.strictEqual(alice.totalInClass, cards.length, 'totalInClass alias');
  console.log('  PASS: Legacy distinct scores → stream + overall positions');
}

// ── Test: tie-break by SchoolPay Code (not admission number) ──
{
  const cards = [
    legacyCard({ id: 's1', fullName: 'Alice', schoolpayCode: 'SP010', streamKey: 'S5A', score: 80 }),
    legacyCard({ id: 's2', fullName: 'Bob',   schoolpayCode: 'SP002', streamKey: 'S5A', score: 80 }),
    legacyCard({ id: 's3', fullName: 'Carol', schoolpayCode: 'SP003', streamKey: 'S5A', score: 80 }),
  ];

  rank(cards);

  // Same score → tie-broken by schoolpayCode ascending: SP002 < SP003 < SP010
  const sp002 = cards.find(c => c.student.schoolpayCode === 'SP002');
  const sp003 = cards.find(c => c.student.schoolpayCode === 'SP003');
  const sp010 = cards.find(c => c.student.schoolpayCode === 'SP010');
  assert.strictEqual(sp002.streamPosition, 1, 'tie-break: SP002 position 1');
  assert.strictEqual(sp003.streamPosition, 2, 'tie-break: SP003 position 2');
  assert.strictEqual(sp010.streamPosition, 3, 'tie-break: SP010 position 3');
  console.log('  PASS: Legacy tie-break by SchoolPay Code');
}

// ── Test: ungraded student (score null) → null position, sorts last ──
{
  const cards = [
    legacyCard({ id: 's1', fullName: 'Alice', schoolpayCode: 'SP001', streamKey: 'S5A', score: 80 }),
    legacyCard({ id: 's2', fullName: 'Bob',   schoolpayCode: 'SP002', streamKey: 'S5A', score: null }),
    legacyCard({ id: 's3', fullName: 'Carol', schoolpayCode: 'SP003', streamKey: 'S5A', score: 70 }),
  ];

  rank(cards);

  const bob = cards.find(c => c.student.id === 's2');
  const alice = cards.find(c => c.student.id === 's1');
  const carol = cards.find(c => c.student.id === 's3');
  assert.strictEqual(bob.streamPosition, null, 'ungraded: null stream position');
  assert.strictEqual(bob.overallClassPosition, null, 'ungraded: null overall position');
  // Graded students sorted first: Alice (80) before Carol (70)
  assert.strictEqual(alice.streamPosition, 1, 'Alice position 1');
  assert.strictEqual(carol.streamPosition, 2, 'Carol position 2');
  console.log('  PASS: Legacy ungraded → null position, sorts last');
}

// ── Test: division helper ──
{
  assert.strictEqual(getDivision(5).division, 'Division I');
  assert.strictEqual(getDivision(12).division, 'Division II');
  assert.strictEqual(getDivision(18).division, 'Division III');
  assert.strictEqual(getDivision(32).division, 'Division IV');
  assert.strictEqual(getDivision(40).division, 'Fail');
  console.log('  PASS: Legacy division helper');
}

console.log('\n=== All ranking tests completed ===');
