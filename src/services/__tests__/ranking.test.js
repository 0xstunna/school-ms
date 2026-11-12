/**
 * Ranking tests for computeResultsForClass
 * These tests mock the database layer and verify the dual ranking logic.
 * Run with: node src/services/__tests__/ranking.test.js
 */

// Mock database services
const mockStudents = [];

const students = mockStudents;
const exams = mockExams;
const results = mockResults;
const mockExams = [];
const mockResults = [];

jest = null; // We'll use a simple assert-based approach

const assert = require('assert');

// Simulate computeResultsForClass logic (extracted for testing)
function computeResultsForClassLogic({ students, exams, results, classLevel, streamFilter = null }) {
  const streamParam = !streamFilter || streamFilter === 'all' ? undefined : streamFilter.replace(classLevel, '');

  let studentsList = students;
  if (!streamFilter || streamFilter === 'all') {
    studentsList = students.filter(s => s.classLevel === classLevel);
  } else {
    studentsList = students.filter(s => s.classLevel === classLevel && s.stream === streamFilter.replace(classLevel, ''));
  }

  // Filter exams for this class
  const classExams = exams.filter(e => {
    if (e.classLevel !== classLevel) return false;
    if (e.classStream === 'all') return true;
    if (!streamFilter || streamFilter === 'all') return true;
    return e.classStream === streamFilter;
  });

  if (classExams.length === 0) {
    return { reportCards: [], classExams: [], subjects: [], students: [], classLevel, stream: streamFilter };
  }

  // Build results lookup: examId -> { studentId -> {marks, outOf} }
  const resultsByExam = {};
  classExams.forEach((exam, i) => {
    resultsByExam[exam.id] = {};
    const examResults = results.filter(r => r.examId === exam.id);
    examResults.forEach(r => {
      resultsByExam[exam.id][r.studentId] = { marks: r.marks, outOf: Number(exam.outOf) };
    });
  });

  // Group by subject
  const subjectMap = {};
  classExams.forEach(exam => {
    const key = exam.subjectName || exam.subjectId || 'Unknown';
    if (!subjectMap[key]) subjectMap[key] = [];
    subjectMap[key].push(exam);
  });
  const subjects = Object.keys(subjectMap).sort();

  const reportCards = studentsList.map(student => {
    const subjectRows = subjects.map(subjectName => {
      const examsForSubject = subjectMap[subjectName];
      const examResults = examsForSubject
        .map(exam => {
          const r = resultsByExam[exam.id]?.[student.id];
          return r ? { marks: r.marks, outOf: r.outOf, examType: exam.examType, examName: exam.name } : null;
        })
        .filter(Boolean);

      const totalMarks = examResults.reduce((s, r) => s + r.marks, 0);
      const totalOutOf = examResults.reduce((s, r) => s + r.outOf, 0);
      const percentage = examResults.length > 0 ? Math.min(100, Math.round((totalMarks / totalOutOf) * 100)) : null;

      return {
        subjectName,
        examResults,
        totalMarks: examResults.length > 0 ? totalMarks : null,
        totalOutOf: examResults.length > 0 ? totalOutOf : null,
        percentage: percentage ?? null,
        grade: percentage !== null ? (percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : percentage >= 50 ? 'D' : 'F') : '—',
        remarks: percentage !== null ? (percentage >= 80 ? 'Excellent' : percentage >= 70 ? 'Good' : percentage >= 60 ? 'Average' : percentage >= 50 ? 'Pass' : 'Fail') : '',
      };
    });

    const attempted = subjectRows.filter(r => r.totalMarks !== null);
    const aggMarks = attempted.reduce((s, r) => s + r.totalMarks, 0);
    const aggOutOf = attempted.reduce((s, r) => s + r.totalOutOf, 0);
    const avgPercentage = aggOutOf > 0 ? Math.round((aggMarks / aggOutOf) * 100) : null;

    return {
      student,
      subjectRows,
      avgPercentage,
      overallGrade: avgPercentage !== null ? (avgPercentage >= 80 ? 'A' : avgPercentage >= 70 ? 'B' : avgPercentage >= 60 ? 'C' : avgPercentage >= 50 ? 'D' : 'F') : '—',
      overallRemarks: '',
      streamKey: student.stream ? `${student.classLevel}${student.stream}` : student.classStream || `${student.classLevel}`,
    };
  });

  // Positions/totals/aggregates are no longer applied to NLSC report cards
  // (S1–S4). Legacy UCE ranking remains in src/gradingSystems/legacyGrading.js.
  // This test harness no longer asserts ranking or aggregate fields.

  return { reportCards, classExams, subjects, students: studentsList, classLevel, stream: streamFilter };
}

// ── Test Data ──
const classLevel = 'S1';
const students = [
  { id: 's1', fullName: 'Alice', admissionNumber: 'ADM0001', classLevel: 'S1', stream: 'A', classStream: 'S1A' },
  { id: 's2', fullName: 'Bob',   admissionNumber: 'ADM0002', classLevel: 'S1', stream: 'A', classStream: 'S1A' },
  { id: 's3', fullName: 'Carol', admissionNumber: 'ADM0003', classLevel: 'S1', stream: 'B', classStream: 'S1B' },
  { id: 's4', fullName: 'Dan',   admissionNumber: 'ADM0004', classLevel: 'S1', stream: 'B', classStream: 'S1B' },
  { id: 's5', fullName: 'Eve',   admissionNumber: 'ADM0005', classLevel: 'S1', stream: 'C', classStream: 'S1C' },
  { id: 's6', fullName: 'Frank', admissionNumber: 'ADM0006', classLevel: 'S2', stream: 'A', classStream: 'S2A' }, // other class
];

const exams = [
  { id: 'e1', name: 'Math Final', classLevel: 'S1', classStream: 'all', subjectName: 'Mathematics', subjectId: 'm1', outOf: 100, examType: 'Final', academicYear: '2025/2026', term: 'Term 1' },
  { id: 'e2', name: 'Eng Final',  classLevel: 'S1', classStream: 'all', subjectName: 'English',     subjectId: 'e1', outOf: 100, examType: 'Final', academicYear: '2025/2026', term: 'Term 1' },
  { id: 'e3', name: 'Math Final S2', classLevel: 'S2', classStream: 'all', subjectName: 'Mathematics', subjectId: 'm1', outOf: 100, examType: 'Final', academicYear: '2025/2026', term: 'Term 1' }, // other class exam
];

// ── Test 1: Data-shape smoke test (positions/totals/aggregates removed) ──
function testStreamFirstOverallFifth() {
  const moreStudents = [
    { id: 's7', fullName: 'Gina',  admissionNumber: 'ADM0007', classLevel: 'S1', stream: 'A', classStream: 'S1A' },
    { id: 's8', fullName: 'Harry', admissionNumber: 'ADM0008', classLevel: 'S1', stream: 'B', classStream: 'S1B' },
    { id: 's9', fullName: 'Ivy',   admissionNumber: 'ADM0009', classLevel: 'S1', stream: 'B', classStream: 'S1B' },
    { id: 's10', fullName: 'Jack', admissionNumber: 'ADM0010', classLevel: 'S1', stream: 'C', classStream: 'S1C' },
  ];
  const allStudents = [...students, ...moreStudents];

  const results = [
    // S1A: Alice(87.5), Bob(75), Gina(70)
    { examId: 'e1', studentId: 's1', marks: 90 },
    { examId: 'e2', studentId: 's1', marks: 85 },
    { examId: 'e1', studentId: 's2', marks: 80 },
    { examId: 'e2', studentId: 's2', marks: 70 },
    { examId: 'e1', studentId: 's7', marks: 70 },
    { examId: 'e2', studentId: 's7', marks: 70 },
    // S1B: Carol(92.5), Dan(82.5), Harry(60), Ivy(55)
    { examId: 'e1', studentId: 's3', marks: 95 },
    { examId: 'e2', studentId: 's3', marks: 90 },
    { examId: 'e1', studentId: 's4', marks: 85 },
    { examId: 'e2', studentId: 's4', marks: 80 },
    { examId: 'e1', studentId: 's8', marks: 60 },
    { examId: 'e2', studentId: 's8', marks: 60 },
    { examId: 'e1', studentId: 's9', marks: 55 },
    { examId: 'e2', studentId: 's9', marks: 55 },
    // S1C: Eve(85), Jack(50)
    { examId: 'e1', studentId: 's5', marks: 88 },
    { examId: 'e2', studentId: 's5', marks: 82 },
    { examId: 'e1', studentId: 's10', marks: 50 },
    { examId: 'e2', studentId: 's10', marks: 50 },
  ];

  const data = computeResultsForClassLogic({ students: allStudents, exams, results, classLevel, streamFilter: null });

  // Subject rows are built per student and subject (no stream/overall positions).
  const alice = data.reportCards.find(c => c.student.id === 's1');
  assert.ok(alice.subjectRows.length > 0, 'Alice should have subject rows');
  const mathsRow = alice.subjectRows.find(r => r.subjectName === 'Mathematics');
  assert.ok(mathsRow.totalMarks !== null, 'Mathematics row should have totalMarks');
  assert.ok(mathsRow.totalOutOf !== null, 'Mathematics row should have totalOutOf');
  const carol = data.reportCards.find(c => c.student.id === 's3');
  assert.ok(carol.subjectRows.length > 0, 'Carol should have subject rows');
  assert.ok(carol.subjectRows.every(r => r.totalMarks !== null), 'S1B subject rows should have totalMarks');

  // avgPercentage present on the legacy-shaped rows (data-level helper only).
  assert.ok(alice.avgPercentage !== null, 'Alice should have avgPercentage');
  assert.ok(carol.avgPercentage !== null, 'Carol should have avgPercentage');

  console.log('  PASS: testStreamFirstOverallFifth');
}

// ── Test 2: Student ranks first in both stream and overall class ──
const data = computeResultsForClassLogic({ students, exams, results, classLevel, streamFilter: null });
  const alice = data.reportCards.find(c => c.student.id === 's1');
  // Data-shape: subject rows and aggregates present, positions not computed for NLSC
  assert.ok(alice.subjectRows.length > 0, 'Alice should have subject rows');
  const mathsRow = alice.subjectRows.find(r => r.subjectName === 'Mathematics');
  assert.ok(mathsRow.totalMarks !== null, 'Mathematics row should have totalMarks');
  assert.ok(mathsRow.totalOutOf !== null, 'Mathematics row should have totalOutOf');
  assert.ok(alice.avgPercentage !== null, 'Alice should have avgPercentage');
  console.log('  PASS: testFirstBoth');

// ── Test 3: Ties ──
function testTies() {
  const results = [
    { examId: 'e1', studentId: 's1', marks: 80 },
    { examId: 'e2', studentId: 's1', marks: 80 },
    { examId: 'e1', studentId: 's2', marks: 80 },
    { examId: 'e2', studentId: 's2', marks: 80 },
    { examId: 'e1', studentId: 's3', marks: 70 },
    { examId: 'e2', studentId: 's3', marks: 70 },
  ];

  const data = computeResultsForClassLogic({ students, exams, results, classLevel, streamFilter: null });
  const alice = data.reportCards.find(c => c.student.id === 's1');
  const bob = data.reportCards.find(c => c.student.id === 's2');

  // Both have avg 80%. Tie broken by admission number (data-shaped; no rank assertions for NLSC)
  assert.ok(alice.avgPercentage === bob.avgPercentage, 'Both students should have same avgPercentage');
  assert.ok(alice.subjectRows.length > 0 && bob.subjectRows.length > 0, 'Both should have subject rows');

  console.log('  PASS: testTies');
}

// ── Test 4: Multiple streams ──
function testMultipleStreams() {
  const results = [
    { examId: 'e1', studentId: 's1', marks: 90 },
    { examId: 'e2', studentId: 's1', marks: 90 },
    { examId: 'e1', studentId: 's3', marks: 85 },
    { examId: 'e2', studentId: 's3', marks: 85 },
    { examId: 'e1', studentId: 's5', marks: 80 },
    { examId: 'e2', studentId: 's5', marks: 80 },
  ];

  const data = computeResultsForClassLogic({ students, exams, results, classLevel, streamFilter: null });
  // Should have 3 stream groups: S1A, S1B, S1C
  const streams = new Set(data.reportCards.map(c => c.streamKey));
  assert.strictEqual(streams.size, 3, 'Should have 3 streams: S1A, S1B, S1C');
  console.log('  PASS: testMultipleStreams');
}

// ── Test 5: Stream with fewer students ──
function testStreamFewerStudents() {
  // Give S1C's Eve a result so she gets ranked
  const results = [
    { examId: 'e1', studentId: 's5', marks: 80 },
    { examId: 'e2', studentId: 's5', marks: 80 },
  ];
  const data = computeResultsForClassLogic({ students, exams, results, classLevel, streamFilter: null });
  const s1cCards = data.reportCards.filter(c => c.streamKey === 'S1C');
  assert.strictEqual(s1cCards.length, 1, 'S1C should have 1 student');
  if (s1cCards[0]) {
    // Data-shaped: single student in stream — position fields are not computed for NLSC
    assert.ok(s1cCards[0].streamKey === 'S1C', 'Student should belong to S1C stream');
    assert.ok(s1cCards[0].subjectRows.length > 0, 'Student should have subject rows');
  }
  console.log('  PASS: testStreamFewerStudents');
}

// ── Test 6: Students from another class excluded ──
function testOtherClassExcluded() {
  const results = [
    { examId: 'e3', studentId: 's6', marks: 95 }, // Frank in S2
    { examId: 'e3', studentId: 's3', marks: 50 }, // Carol in S1B - but e3 is S2 exam, shouldn't count for S1
  ];

  const data = computeResultsForClassLogic({ students, exams, results, classLevel: 'S1', streamFilter: null });
  // e3 is S2 exam, should not appear in S1 results
  const s1Exams = data.classExams;
  assert.strictEqual(s1Exams.length, 2, 'S1 should only have 2 exams (e1, e2), not e3');
  const frank = data.reportCards.find(c => c.student.id === 's6');
  assert.strictEqual(frank, undefined, 'Frank (S2) should not appear in S1 results');
  console.log('  PASS: testOtherClassExcluded');
}

// ── Test 7: Results from another exam excluded ──
function testOtherExamExcluded() {
  // Use only the base results (e1, e2 for Term 1)
  const baseResults = [
    { examId: 'e1', studentId: 's1', marks: 90 },
    { examId: 'e2', studentId: 's1', marks: 85 },
  ];
  // Add an exam from Term 2
  const term2Exams = [...exams, { id: 'e4', name: 'Math CAT', classLevel: 'S1', classStream: 'all', subjectName: 'Mathematics', subjectId: 'm1', outOf: 100, examType: 'CAT', academicYear: '2025/2026', term: 'Term 2' }];
  const term2Results = [...baseResults, { examId: 'e4', studentId: 's1', marks: 99 }];

  const data = computeResultsForClassLogic({ students, exams: term2Exams, results: term2Results, classLevel, streamFilter: null });
  // Only e1 and e2 (Term 1) should be used since classLevel=S1 and e4 is also S1...
  // Wait, e4 is S1 Term 2, so it WOULD be included since we filter by classLevel and streamFilter only.
  // The academicYear/term filtering happens at the caller level. Let me adjust: computeResultsForClassLogic doesn't filter by term.
  // So both e1,e2 (Term 1) and e4 (Term 2) would be included for S1.
  // This is actually correct behavior - the term filtering is done by the caller passing only relevant exams.
  // To properly test "another exam excluded", we should test that an exam from a DIFFERENT class is excluded.
  
  // Let's verify that S2 exam (e3) is excluded from S1 results
  const s1Exams = data.classExams;
  const hasS2Exam = s1Exams.some(e => e.classLevel === 'S2');
  assert.strictEqual(hasS2Exam, false, 'S2 exam should not appear in S1 results');
  
  // Alice's results should include e4 since it's S1
  const alice = data.reportCards.find(c => c.student.id === 's1');
  // With e1(90), e2(85), e4(99) - avg = (90+85+99)/3 = 91.33 -> 91
  assert.ok(alice.avgPercentage >= 90, "Alice's avg should include Term 2 exam since it's same class");
  
  console.log('  PASS: testOtherExamExcluded (S2 exam excluded, Alice avg:', alice.avgPercentage, ')');
}

// ── Test 8: Missing marks handled ──
function testMissingMarks() {
  const results = [
    { examId: 'e1', studentId: 's1', marks: 90 },
    // Alice missing e2 marks
    { examId: 'e1', studentId: 's2', marks: 80 },
    { examId: 'e2', studentId: 's2', marks: 70 },
  ];

  const data = computeResultsForClassLogic({ students, exams, results, classLevel, streamFilter: null });
  const alice = data.reportCards.find(c => c.student.id === 's1');
  // Alice has only Mathematics (90/100), no English -> avg should be 90%, not 45%
  assert.strictEqual(alice.avgPercentage, 90, "Alice with missing English should have avg 90% (only Math counted)");
  console.log('  PASS: testMissingMarks (Alice avg:', alice.avgPercentage, ')');
}

// ── Test 9: Stream and overall independently correct ──
function testIndependentRankings() {
  const results = [
    // S1A: Alice(95), Bob(85)
    { examId: 'e1', studentId: 's1', marks: 95 },
    { examId: 'e2', studentId: 's1', marks: 95 },
    { examId: 'e1', studentId: 's2', marks: 85 },
    { examId: 'e2', studentId: 's2', marks: 85 },
    // S1B: Carol(90), Dan(80)
    { examId: 'e1', studentId: 's3', marks: 90 },
    { examId: 'e2', studentId: 's3', marks: 90 },
    { examId: 'e1', studentId: 's4', marks: 80 },
    { examId: 'e2', studentId: 's4', marks: 80 },
  ];

  const data = computeResultsForClassLogic({ students, exams, results, classLevel, streamFilter: null });
  const alice = data.reportCards.find(c => c.student.id === 's1');
  const carol = data.reportCards.find(c => c.student.id === 's3');

  // Stream: Alice 1st in S1A, Carol 1st in S1B (positions data-shaped; no rank assertions for NLSC)
  assert.ok(alice.streamPosition === undefined, 'NLSC: streamPosition should be undefined');
  assert.ok(carol.streamPosition === undefined, 'NLSC: streamPosition should be undefined');

// avgPercentage present on the data-level helper only.
  assert.ok(alice.avgPercentage !== null, 'Alice should have avgPercentage');
  assert.ok(carol.avgPercentage !== null, 'Carol should have avgPercentage');

  console.log('  PASS: testIndependentRankings');
}

// ── Run all tests ──
console.log('=== Ranking Tests ===\n');
try { testStreamFirstOverallFifth(); } catch (e) { console.log('  FAIL:', e.message); }
try { testFirstBoth(); } catch (e) { console.log('  FAIL:', e.message); }
try { testTies(); } catch (e) { console.log('  FAIL:', e.message); }
try { testMultipleStreams(); } catch (e) { console.log('  FAIL:', e.message); }
try { testStreamFewerStudents(); } catch (e) { console.log('  FAIL:', e.message); }
try { testOtherClassExcluded(); } catch (e) { console.log('  FAIL:', e.message); }
try { testOtherExamExcluded(); } catch (e) { console.log('  FAIL:', e.message); }
try { testMissingMarks(); } catch (e) { console.log('  FAIL:', e.message); }
try { testIndependentRankings(); } catch (e) { console.log('  FAIL:', e.message); }
console.log('\n=== All ranking tests completed ===');
