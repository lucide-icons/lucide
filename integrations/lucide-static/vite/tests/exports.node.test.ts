import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// The browser suite resolves lucide-static through Vite. These checks use Node's own resolver,
// since importing the SVG strings in Node is a documented use of the package.

const require = createRequire(import.meta.url);
const packageRoot = path.dirname(require.resolve('lucide-static/package.json'));

test('the root entry resolves to the CommonJS bundle for both import and require', () => {
  const expected = path.join(packageRoot, 'dist/cjs/lucide-static.js');

  assert.equal(fileURLToPath(import.meta.resolve('lucide-static')), expected);
  assert.equal(require.resolve('lucide-static'), expected);
  assert.ok(existsSync(expected), `${expected} does not exist`);
});

test('the resolved entry loads and exports icons as SVG strings', async () => {
  const esm = await import('lucide-static');
  const cjs: typeof esm = require('lucide-static');

  for (const { MessageSquare } of [esm, cjs]) {
    assert.match(MessageSquare, /<svg\s/);
    assert.match(MessageSquare, /class="lucide lucide-message-square"/);
    assert.match(MessageSquare, /<\/svg>\s*$/);
  }
});

test('the static assets cover the same icons', () => {
  const iconFiles = readdirSync(path.join(packageRoot, 'icons'))
    .filter((file) => file.endsWith('.svg'))
    .map((file) => path.basename(file, '.svg'));
  const iconNodes: Record<string, unknown> = require('lucide-static/icon-nodes.json');
  const tags: Record<string, string[]> = require('lucide-static/tags.json');
  const sprite = readFileSync(require.resolve('lucide-static/sprite.svg'), 'utf8');
  const symbols = Array.from(sprite.matchAll(/<symbol id="([^"]+)"/g), ([, id]) => id);

  // The files and the sprite also hold aliases, the JSON files only the canonical names.
  assert.deepEqual(symbols.sort(), iconFiles.sort());
  assert.deepEqual(Object.keys(tags).sort(), Object.keys(iconNodes).sort());

  const missing = Object.keys(iconNodes).filter((name) => !iconFiles.includes(name));
  assert.deepEqual(missing, []);
  assert.ok(tags.camera.includes('photography'));
});
