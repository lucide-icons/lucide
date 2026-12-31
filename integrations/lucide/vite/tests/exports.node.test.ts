import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// The browser suite resolves lucide through Vite. These checks use Node's own resolver, which
// ignores the `module` field, and the package fields that a CDN and older bundlers read.

const require = createRequire(import.meta.url);
const manifestPath = require.resolve('lucide/package.json');
const packageRoot = path.dirname(manifestPath);

test('the root entry resolves to the CommonJS bundle for both import and require', () => {
  const expected = path.join(packageRoot, 'dist/cjs/lucide.js');

  assert.equal(fileURLToPath(import.meta.resolve('lucide')), expected);
  assert.equal(require.resolve('lucide'), expected);
  assert.ok(existsSync(expected), `${expected} does not exist`);
});

test('every entry field in package.json points at a file that was built', () => {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

  for (const field of ['main', 'main:umd', 'module', 'unpkg', 'typings']) {
    const file = path.join(packageRoot, manifest[field]);
    assert.ok(existsSync(file), `"${field}" points at ${file}, which does not exist`);
  }
});

test('the resolved entry loads without a DOM and exposes its named exports', async () => {
  const esm = await import('lucide');
  const cjs: typeof esm = require('lucide');

  for (const { Camera, createElement, createIcons, Edit2, icons, Pen } of [esm, cjs]) {
    assert.equal(typeof createIcons, 'function');
    assert.equal(typeof createElement, 'function');
    assert.equal(Camera[0][0], 'path');
    assert.equal(icons.Camera, Camera);
    assert.equal(Edit2, Pen);
  }
});
