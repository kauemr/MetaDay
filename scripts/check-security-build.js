import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const cspTag = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/i);

assert.ok(cspTag, 'Production build must contain a Content-Security-Policy meta tag.');
const csp = cspTag[1];

for (const directive of [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
]) {
  assert.ok(csp.includes(directive), `CSP is missing required directive: ${directive}`);
}

const supabaseHost = csp.match(/https:\/\/([a-z0-9-]+\.supabase\.co)/)?.[1];
assert.ok(supabaseHost, 'CSP must allow a Supabase project HTTPS origin.');
assert.ok(
  csp.includes(`wss://${supabaseHost}`),
  'CSP must allow the matching Supabase WebSocket origin.',
);

assert.ok(!csp.includes("'unsafe-eval'"), 'Production CSP must not allow unsafe-eval.');
assert.ok(
  html.includes('<meta name="referrer" content="strict-origin-when-cross-origin">'),
  'Production build must contain a Referrer Policy meta tag.',
);

console.log('Production security policy verified.');
