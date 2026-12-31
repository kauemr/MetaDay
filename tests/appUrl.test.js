import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolveAppUrl } from '../src/lib/appUrl.js';

test('usa o domínio fixo do MetaDay quando a variável não está definida', () => {
  assert.equal(resolveAppUrl(undefined), 'https://kauemr.github.io/MetaDay/');
  assert.equal(resolveAppUrl(''), 'https://kauemr.github.io/MetaDay/');
});

test('normaliza a URL configurada e preserva o caminho do GitHub Pages', () => {
  assert.equal(
    resolveAppUrl('https://kauemr.github.io/MetaDay///'),
    'https://kauemr.github.io/MetaDay/'
  );
});

test('permite HTTP somente em endereços locais de desenvolvimento', () => {
  assert.equal(resolveAppUrl('http://localhost:5173/MetaDay'), 'http://localhost:5173/MetaDay/');
});

test('rejeita protocolo HTTP em domínio público', () => {
  assert.throws(() => resolveAppUrl('http://example.com'), /HTTPS/);
});

test('rejeita credenciais, query string e fragmento na URL base', () => {
  assert.throws(() => resolveAppUrl('https://user:pass@example.com'), /credenciais/);
  assert.throws(() => resolveAppUrl('https://example.com/?next=https://attacker.example'), /query string/);
  assert.throws(() => resolveAppUrl('https://example.com/#recovery'), /fragmento/);
});

test('os redirecionamentos de autenticação não dependem da origem da página', async () => {
  const source = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8');
  assert.equal(source.includes('window.location.origin'), false);
  assert.equal(source.includes('req.headers.host'), false);
  assert.ok(source.includes('emailRedirectTo: APP_URL'));
  assert.ok(source.includes('redirectTo: APP_URL'));
});

test('usa a raiz no Cloudflare Pages e preserva o caminho do GitHub Pages', async () => {
  const source = await readFile(new URL('../vite.config.js', import.meta.url), 'utf8');
  assert.ok(source.includes("process.env.CF_PAGES === '1' ? '/' : '/MetaDay/'"));
});
