import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('PWA manifest uses the GitHub Pages subpath safely', () => {
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.src === './icon.svg' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.src === './icon.svg' && icon.purpose === 'maskable'));
});

test('HTML exposes install metadata for Android and iOS home-screen mode', () => {
  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(html, /name="mobile-web-app-capable" content="yes"/);
  assert.match(html, /name="apple-mobile-web-app-capable" content="yes"/);
  assert.match(html, /name="apple-mobile-web-app-title" content="MetaDay"/);
  assert.match(html, /viewport-fit=cover/);
});
