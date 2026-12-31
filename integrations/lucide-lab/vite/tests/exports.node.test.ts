import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// The browser suite resolves @lucide/lab through Vite. These checks use Node's own resolver,
// which ignores the `module` field.

const require = createRequire(import.meta.url);
const manifestPath = require.resolve('@lucide/lab/package.json');
const packageRoot = path.dirname(manifestPath);

test('the root entry resolves to the CommonJS bundle for both import and require', () => {
  const expected = path.join(packageRoot, 'dist/cjs/lucide-lab.js');

  assert.equal(fileURLToPath(import.meta.resolve('@lucide/lab')), expected);
  assert.equal(require.resolve('@lucide/lab'), expected);
  assert.ok(existsSync(expected), `${expected} does not exist`);
});

test('every entry field in package.json points at a file that was built', () => {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

  for (const field of ['main', 'module', 'typings']) {
    const file = path.join(packageRoot, manifest[field]);
    assert.ok(existsSync(file), `"${field}" points at ${file}, which does not exist`);
  }
});

test('the resolved entry loads and exports icon nodes', async () => {
  const esm = await import('@lucide/lab');
  const cjs: typeof esm = require('@lucide/lab');

  for (const { coconut, sausage } of [esm, cjs]) {
    for (const iconNode of [coconut, sausage]) {
      assert.ok(iconNode.length > 0);
      for (const [tagName, attributes] of iconNode) {
        assert.equal(typeof tagName, 'string');
        assert.equal(typeof attributes, 'object');
      }
    }
  }
});
