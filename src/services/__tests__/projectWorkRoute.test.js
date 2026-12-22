import assert from 'node:assert/strict';
import fs from 'node:fs';

const app = fs.readFileSync('src/App.jsx', 'utf8');

assert.ok(app.includes('path="project-work"'), 'Project Work route must remain registered');
assert.ok(
  !app.match(/path="project-work"[\s\S]{0,300}render=/),
  'Project Work route must not use React Router v5 render syntax',
);
assert.ok(
  app.match(/path="project-work"[\s\S]{0,300}element=/),
  'Project Work route must use the React Router v6 element property',
);
assert.ok(
  app.match(/FeatureRoute feature="nlscGrading"/),
  'Project Work route must retain the NLSC feature gate',
);
assert.ok(
  app.match(/RoleGuard roles=\{\['admin','teacher'\]\}/),
  'Project Work route must retain admin and teacher authorization',
);

console.log('PASS: Project Work uses React Router v6 element routing');
console.log('PASS: Project Work retains NLSC and role guards');
