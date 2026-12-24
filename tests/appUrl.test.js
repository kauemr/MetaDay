import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAppUrl } from '../src/lib/appUrl.js';

import { readFile } from 'node:fs/promises';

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

test('os redirecionamentos de autenticação não dependem da origem do request', async () => {
  const source = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /window\\.location\\.origin|req\\.headers\\.host/i);
  assert.match(source, /emailRedirectTo:\\s*APP_URL/);
  assert.match(source, /redirectTo:\\s*APP_URL/);
});
