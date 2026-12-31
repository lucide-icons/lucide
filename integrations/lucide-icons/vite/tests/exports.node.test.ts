import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// The browser suite resolves @lucide/icons through Vite. These checks use Node's own resolver,
// so the `exports` map is verified the way a server runtime sees it.

const require = createRequire(import.meta.url);

const inPackage = (file: string) => {
  assert.ok(existsSync(file), `${file} does not exist`);
  return file.replaceAll('\\', '/').replace(/^.*\/icons\/dist\//, 'dist/');
};

const resolveImport = (specifier: string) =>
  inPackage(fileURLToPath(import.meta.resolve(specifier)));
const resolveRequire = (specifier: string) => inPackage(require.resolve(specifier));

test('the root and build entries resolve to ESM for import and CommonJS for require', () => {
  assert.equal(resolveImport('@lucide/icons'), 'dist/esm/lucide-icons.mjs');
  assert.equal(resolveRequire('@lucide/icons'), 'dist/cjs/lucide-icons.cjs');
  assert.equal(resolveImport('@lucide/icons/build'), 'dist/esm/build.mjs');
  assert.equal(resolveRequire('@lucide/icons/build'), 'dist/cjs/build.cjs');
});

test('the single icon and dynamic entries resolve to their ESM modules', () => {
  assert.equal(resolveImport('@lucide/icons/icons/camera'), 'dist/esm/icons/camera.mjs');
  assert.equal(resolveRequire('@lucide/icons/icons/camera'), 'dist/esm/icons/camera.mjs');
  assert.equal(resolveImport('@lucide/icons/dynamic'), 'dist/esm/dynamic.mjs');
  assert.equal(resolveRequire('@lucide/icons/dynamic'), 'dist/esm/dynamic.mjs');
});

test('the resolved entries load and build an icon on the server', async () => {
  const icons = [await import('@lucide/icons'), require('@lucide/icons')];
  const builders = [await import('@lucide/icons/build'), require('@lucide/icons/build')];

  for (const [index, { Camera }] of icons.entries()) {
    const { buildLucideDataUri, buildLucideSvg } = builders[index];
    const svg = buildLucideSvg(Camera, { size: 32, color: 'purple' });

    assert.match(svg, /^<svg /);
    assert.match(svg, /class="lucide lucide-camera"/);
    assert.match(svg, /width="32"/);
    assert.match(svg, /stroke="purple"/);

    const [prefix, data] = buildLucideDataUri(Camera, { size: 32, color: 'purple' }).split(',');
    assert.equal(prefix, 'data:image/svg+xml;base64');
    assert.equal(Buffer.from(data, 'base64').toString('utf8'), svg);
  }
});

test('the dynamic entry loads an icon by name', async () => {
  const { lucideDynamicIconImports, lucideIconNames } = await import('@lucide/icons/dynamic');
  const { default: camera } = await lucideDynamicIconImports.camera();

  assert.equal(camera.name, 'camera');
  assert.ok(lucideIconNames.includes('camera'));
  assert.ok(lucideIconNames.includes('edit-2'));
});
