import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const cspMatch = html.match(/<meta\\s+http-equiv="Content-Security-Policy"\\s+content="([^"]+)">/i);

assert.ok(cspMatch, 'Production build must contain a Content-Security-Policy meta tag.');
const csp = cspMatch[1];

for (const directive of [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self'",
  "form-action 'self'",
  'https://bzxzntkyjsvwgoyjtwym.supabase.co',
  'upgrade-insecure-requests',
]) {
  assert.ok(csp.includes(directive), `CSP is missing required directive: ${directive}`);
}

assert.ok(!csp.includes("'unsafe-eval'"), 'Production CSP must not allow unsafe-eval.');
assert.ok(
  /<meta\\s+name="referrer"\\s+content="strict-origin-when-cross-origin">/i.test(html),
  'Production build must contain a Referrer Policy meta tag.',
);

console.log('Production security policy verified.');
