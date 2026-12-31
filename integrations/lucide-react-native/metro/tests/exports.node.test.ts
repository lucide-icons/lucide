import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Metro resolves lucide-react-native through the `react-native` condition. These checks use Node's
// own resolver, which is what Jest and other Node tooling see. react-native itself can't be loaded
// by Node, so they stop at resolving.

const require = createRequire(import.meta.url);

const inPackage = (file: string) => {
  assert.ok(existsSync(file), `${file} does not exist`);
  return file.replaceAll('\\', '/').replace(/^.*\/lucide-react-native\/dist\//, 'dist/');
};

const resolveImport = (specifier: string) =>
  inPackage(fileURLToPath(import.meta.resolve(specifier)));
const resolveRequire = (specifier: string) => inPackage(require.resolve(specifier));

test('the package entries resolve to ESM for import and CommonJS for require', () => {
  assert.equal(resolveImport('lucide-react-native'), 'dist/esm/lucide-react-native.mjs');
  assert.equal(resolveRequire('lucide-react-native'), 'dist/cjs/lucide-react-native.js');
  assert.equal(resolveImport('lucide-react-native/icons'), 'dist/esm/icons/index.mjs');
  assert.equal(resolveRequire('lucide-react-native/icons'), 'dist/cjs/icons/index.js');
});

test('a single icon resolves by its canonical and alias name', () => {
  for (const name of ['pen', 'edit-2']) {
    const specifier = `lucide-react-native/icons/${name}`;
    assert.equal(resolveImport(specifier), `dist/esm/icons/${name}.mjs`);
    assert.equal(resolveRequire(specifier), `dist/cjs/icons/${name}.js`);
  }
});
