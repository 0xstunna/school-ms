import assert from 'node:assert/strict';
import fs from 'node:fs';

const rules = fs.readFileSync('firestore.rules', 'utf8');
const app = fs.readFileSync('src/App.jsx', 'utf8');
const configService = fs.readFileSync('src/db/configService.js', 'utf8');

const checks = [
  {
    name: 'active tenant comes from signed custom claims',
    pass: rules.includes('return request.auth.token.schoolId;'),
  },
  {
    name: 'document reads are checked against document ownership',
    pass: rules.includes('return (isStaff() && resourceDoc.data.schoolId == activeSchoolId())'),
  },
  {
    name: 'academic student reads use tenant ownership',
    pass: /match \/students\/\{studentId\}[\s\S]*?allow read: if canReadDoc\(resource\);/.test(rules),
  },
  {
    name: 'exam reads use tenant ownership',
    pass: /match \/exams\/\{examId\}[\s\S]*?allow read: if canReadDoc\(resource\);/.test(rules),
  },
  {
    name: 'exam result reads use tenant ownership',
    pass: /match \/exam_results\/\{resultId\}[\s\S]*?allow read: if canReadDoc\(resource\);/.test(rules),
  },
  {
    name: 'per-school configuration path is governed',
    pass: rules.includes('match /schools/{schoolId}') &&
      rules.includes('match /config/{doc}') &&
      rules.includes('schoolId == activeSchoolId()'),
  },
  {
    name: 'school membership and role claims are live-validated',
    pass: rules.includes('request.auth.token.am == true') &&
      rules.includes('membershipActive[request.auth.token.schoolId] != false'),
  },
  {
    name: 'cold boot does not read a global setup or config fallback',
    pass: app.includes('showOnboarding') &&
      !app.includes('isSetupComplete()') &&
      !app.includes('getConfig()'),
  },
  {
    name: 'setup status requires an explicit schoolId',
    pass: configService.includes("if (!schoolId) throw new Error('schoolId is required to read setup status.')"),
  },
];

let failed = 0;
for (const check of checks) {
  if (check.pass) {
    console.log(`PASS: ${check.name}`);
  } else {
    failed++;
    console.error(`FAIL: ${check.name}`);
  }
}

assert.equal(failed, 0);
console.log(`\nTenant isolation rules static checks: ${checks.length - failed} passed, ${failed} failed`);
