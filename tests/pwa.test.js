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

test('iPhone standalone mode reserves the safe area and notices do not dim the whole app', async () => {
  const styles = await readFile(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(styles, /@media\s*\(display-mode:\s*standalone\)/);
  assert.match(styles, /env\(safe-area-inset-top\)/);
  assert.match(styles, /\.notice-overlay\s*\{[\s\S]*?background:\s*transparent/);
  assert.match(styles, /\.notice-overlay\s*\{[\s\S]*?pointer-events:\s*none/);
  assert.match(app, /className=\{`notice-overlay notice-overlay-\$\{noticeTone\}`}\s*/);
  assert.match(app, /className=\{`notice-modal notice-toast notice-toast-\$\{noticeTone\}`} role="status"/);
});


test('notification success uses a shared non-blocking notice on every platform', () => {
  assert.match(app, /setNotice\('Notificações ativadas neste dispositivo/);
  assert.match(app, /className=\{`notice-overlay notice-overlay-\$\{noticeTone\}`}\s*/);
  assert.match(app, /className=\{`notice-modal notice-toast notice-toast-\$\{noticeTone\}`} role="status"/);
  assert.doesNotMatch(app, /notice && <div className="modal-overlay"/);
});

test('navigation drawer locks background scrolling and contains its own scroll area', async () => {
  const styles = await readFile(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(app, /root\.classList\.add\('metaday-menu-open'\)/);
  assert.match(app, /body\.classList\.add\('metaday-menu-open'\)/);
  assert.match(app, /\}, \[menuOpen\]\)/);
  assert.match(styles, /html\.metaday-menu-open,[\s\S]*?body\.metaday-menu-open\s*\{[\s\S]*?overflow:\s*hidden/);
  assert.match(styles, /\.navigation-drawer\s*\{[\s\S]*?height:\s*100dvh[\s\S]*?overflow-y:\s*auto[\s\S]*?overscroll-behavior-y:\s*contain/);
});


test('all notification tones and inline feedback share the MetaDay visual system', async () => {
  const styles = await readFile(new URL('../src/design-system.css', import.meta.url), 'utf8');
  assert.match(app, /const noticeTone =/);
  assert.match(app, /noticeTone === 'success'/);
  assert.match(app, /noticeTone === 'error'/);
  assert.match(styles, /\.notice-toast-success/);
  assert.match(styles, /\.notice-toast-error/);
  assert.match(styles, /\.task-hub-feedback/);
  assert.match(styles, /\.account-feedback/);
});


test('notice classifier separates warnings from errors and success states', async () => {
  const styles = await readFile(new URL('../src/design-system.css', import.meta.url), 'utf8');
  assert.match(app, /limite do plano gratuito\|confira\|escolha\|entre na sua conta\|exclusivo/);
  assert.match(app, /não disponibilizou\|não permitiu\|negad/);
  assert.match(app, /noticeTone === 'warning' \? 'Atenção'/);
  assert.match(app, /noticeTone === 'warning' \? AlertTriangle/);
  assert.match(styles, /\.notice-toast-warning/);
});
