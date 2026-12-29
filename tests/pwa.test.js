import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8');

test('PWA manifest uses the GitHub Pages subpath safely and declares install icons', () => {
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192' && icon.src === './icon-192.svg'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.src === './icon-512.svg'));
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable' && icon.src === './icon-maskable.svg'));
});

test('HTML exposes install metadata for Android and iOS home-screen mode', () => {
  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(html, /name="mobile-web-app-capable" content="yes"/);
  assert.match(html, /name="apple-mobile-web-app-capable" content="yes"/);
  assert.match(html, /name="apple-mobile-web-app-title" content="MetaDay"/);
  assert.match(html, /viewport-fit=cover/);
});

test('application exposes an accessible install action and handles installed state', () => {
  assert.match(app, /beforeinstallprompt/);
  assert.match(app, /appinstalled/);
  assert.match(app, /aria-label="Instalar aplicativo MetaDay"/);
  assert.match(app, /Adicionar à Tela de Início/);
});
