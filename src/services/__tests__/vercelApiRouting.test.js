import assert from 'node:assert/strict';
import fs from 'node:fs';

const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const apiIndex = fs.readFileSync('api/index.js', 'utf8');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));

const apiRewrite = vercel.rewrites?.find((rewrite) =>
  rewrite.source === '/api/:path*' && rewrite.destination === '/api/index'
);
const spaRewrite = vercel.rewrites?.find((rewrite) =>
  rewrite.source === '/(.*)' && rewrite.destination === '/index.html'
);

assert.ok(apiRewrite, 'API requests must be routed before the SPA fallback');
assert.ok(spaRewrite, 'SPA fallback must remain configured');
assert.ok(
  vercel.rewrites.indexOf(apiRewrite) < vercel.rewrites.indexOf(spaRewrite),
  'API rewrite must precede the catch-all SPA rewrite',
);
assert.ok(apiIndex.includes("import('../src/server/index.js')"), 'Vercel adapter must load the trusted Express app');
assert.ok(packageJson.dependencies?.express, 'Express must be declared as a runtime dependency');

console.log('PASS: Vercel API rewrite precedes SPA fallback');
console.log('PASS: Vercel serverless adapter loads the trusted Express app');
console.log('PASS: Express is declared as a runtime dependency');
