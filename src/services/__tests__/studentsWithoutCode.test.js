/**
 * Students-without-SchoolPay-Code report tests
 * =============================================
 *
 * Covers the read-only diagnostic used before admission number is removed.
 * All fixtures are fake (in-memory) — no Firestore is touched.
 *
 * Run with: node src/services/__tests__/studentsWithoutCode.test.js
 */

import assert from 'node:assert/strict';

import { getStudentsWithoutSchoolpayCode } from '../../db/studentService.js';

const students = [
  { id: 's1', fullName: 'Alice',   schoolpayCode: 'SP001', classLevel: 'S1', stream: 'A', admissionNumber: 'ADM0001', source: 'schoolpay', status: 'active' },
  { id: 's2', fullName: 'Bob',     schoolpayCode: '',              classLevel: 'S1', stream: 'A', admissionNumber: 'ADM0002', source: 'manual',   status: 'active' },
  { id: 's3', fullName: 'Carol',   schoolpayCode: null,            classLevel: 'S2', stream: 'B', admissionNumber: 'ADM0003', source: 'manual',   status: 'active' },
  { id: 's4', fullName: 'Dan',     schoolpayCode: '   ',           classLevel: 'S3', stream: 'C', admissionNumber: 'ADM0004', source: 'manual',   status: 'active' },
  { id: 's5', fullName: 'Eve',     schoolpayCode: 'SP005',         classLevel: 'S3', stream: 'C', admissionNumber: 'ADM0005', source: 'schoolpay', status: 'active' },
];

async function testMissingCodeReport() {
  const result = await getStudentsWithoutSchoolpayCode(students);
  assert.strictEqual(result.length, 3, 'exactly 3 students missing a code');
  assert.ok(result.some((s) => s.id === 's2'), 'empty code flagged');
  assert.ok(result.some((s) => s.id === 's3'), 'null code flagged');
  assert.ok(result.some((s) => s.id === 's4'), 'whitespace-only code flagged');
  assert.ok(!result.some((s) => s.id === 's1' || s.id === 's5'), 'coded students not flagged');
  console.log('  PASS: testMissingCodeReport');
}

async function testAllHaveCodes() {
  const result = await getStudentsWithoutSchoolpayCode([
    { id: 'a', schoolpayCode: 'SP1' },
    { id: 'b', schoolpayCode: 'SP2' },
  ]);
  assert.strictEqual(result.length, 0, 'no students missing a code');
  console.log('  PASS: testAllHaveCodes');
}

async function testEmptyList() {
  const result = await getStudentsWithoutSchoolpayCode([]);
  assert.strictEqual(result.length, 0, 'empty list returns empty');
  console.log('  PASS: testEmptyList');
}

console.log('=== Students Without SchoolPay Code Report Tests ===');
try {
  await testMissingCodeReport();
  await testAllHaveCodes();
  await testEmptyList();
} catch (e) {
  console.log('  FAIL:', e.message);
  process.exit(1);
}
console.log('\n=== All students-without-code tests completed ===');
process.exit(0);
