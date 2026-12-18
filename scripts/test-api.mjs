// API checks for the signup endpoint. Run against a running server:
//   BASE_URL=http://localhost:3000 npm run test:api
// Uses test addresses at example.com; delete them afterwards if run against production.
const BASE = process.env.BASE_URL || 'http://localhost:3000';
let failed = 0;
const post = (body, ip) => fetch(`${BASE}/api/leads`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(ip ? { 'X-Forwarded-For': ip } : {}) },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});
async function check(name, res, expected) {
  const ok = res.status === expected;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: ${res.status} (expected ${expected})`);
}
const stamp = Date.now();

await check('valid hero lead', await post({ email: `Test+${stamp}@Example.com`, source: 'hero', tier: 'none' }, '10.0.0.1'), 201);
await check('valid pricing lead (Firm)', await post({ email: `test+${stamp}@example.com`, source: 'pricing', tier: 'Firm' }, '10.0.0.1'), 201);
await check('duplicate is accepted quietly', await post({ email: `test+${stamp}@example.com`, source: 'pricing', tier: 'Firm' }, '10.0.0.1'), 201);
await check('invalid email rejected', await post({ email: 'not-an-email', source: 'hero' }, '10.0.0.2'), 400);
await check('too-short email rejected', await post({ email: 'a@b.c', source: 'hero' }, '10.0.0.2'), 400);
await check('unknown source rejected', await post({ email: `x${stamp}@example.com`, source: 'admin' }, '10.0.0.2'), 400);
await check('unknown tier rejected', await post({ email: `x${stamp}@example.com`, source: 'hero', tier: 'Enterprise' }, '10.0.0.2'), 400);
await check('malformed JSON rejected', await post('{oops', '10.0.0.3'), 400);
await check('oversized body rejected', await post({ email: 'a'.repeat(5000) + '@example.com', source: 'hero' }, '10.0.0.3'), 413);
await check('honeypot: fake success', await post({ email: `bot${stamp}@example.com`, source: 'hero', website: 'spam.biz' }, '10.0.0.4'), 201);
await check('no public read (GET /api/leads)', await fetch(`${BASE}/api/leads`), 405);
await check('no public delete', await fetch(`${BASE}/api/leads`, { method: 'DELETE' }), 405);
await check('no other API routes', await fetch(`${BASE}/api/leads/export`), 404);
let last;
for (let i = 0; i < 9; i++) last = await post({ email: `rl${i}-${stamp}@example.com`, source: 'final-cta' }, '10.0.0.9');
await check('rate limit after 8 signups in 10 min', last, 429);
await check('page served', await fetch(`${BASE}/`), 200);

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
