import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// The build resolves @lucide/astro through Vite. These checks use Node's own resolver to verify
// the `exports` map. The package ships its TypeScript and Astro sources, so Node can resolve the
// entries but not load them.

const resolve = (specifier: string) => {
  const file = fileURLToPath(import.meta.resolve(specifier));
  assert.ok(existsSync(file), `${file} does not exist`);
  return file.replaceAll('\\', '/').replace(/^.*\/astro\/src\//, 'src/');
};

test('the package entries resolve to the shipped sources', () => {
  assert.equal(resolve('@lucide/astro'), 'src/lucide-astro.ts');
  assert.equal(resolve('@lucide/astro/icons'), 'src/lucide-astro.ts');
  assert.equal(resolve('@lucide/astro/icons/camera'), 'src/icons/camera.ts');
});
