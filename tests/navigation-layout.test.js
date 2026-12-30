import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('mobile navigation is rendered in a viewport-level React portal', async () => {
  const source = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8');
  assert.match(source, /import \{ createPortal \} from 'react-dom'/);
  assert.match(source, /createPortal\([\s\S]*?document\.body/);
  assert.match(source, /className="mobile-tabbar"/);
  assert.match(source, /className="navigation-drawer"/);
});

test('mobile navigation stays viewport-fixed and the drawer links can scroll independently', async () => {
  const css = await readFile(new URL('../src/hig-design-system.css', import.meta.url), 'utf8');
  assert.match(css, /\.mobile-tabbar\s*\{[^}]*position:\s*fixed\s*!important/s);
  assert.match(css, /\.navigation-drawer\s*\{[^}]*height:\s*100dvh\s*!important/s);
  assert.match(css, /\.navigation-drawer>\.drawer-links\s*\{[^}]*overflow-y:\s*auto\s*!important/s);
});
