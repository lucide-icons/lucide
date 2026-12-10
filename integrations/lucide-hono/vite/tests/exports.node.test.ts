import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { jsx } from 'hono/jsx';

// The browser suite resolves @lucide/hono through Vite. These checks use Node's own resolver,
// which is what a Hono app on a server runtime sees.

const require = createRequire(import.meta.url);

const resolved = (file: string) => {
  assert.ok(existsSync(file), `${file} does not exist`);
  return file.replaceAll('\\', '/');
};

test('the root entry resolves to the ESM bundle for import and the CommonJS bundle for require', () => {
  assert.match(
    resolved(fileURLToPath(import.meta.resolve('@lucide/hono'))),
    /\/hono\/dist\/esm\/lucide-hono\.mjs$/,
  );
  assert.match(resolved(require.resolve('@lucide/hono')), /\/hono\/dist\/cjs\/lucide-hono\.js$/);
});

test('the resolved entries load and render an icon', async () => {
  const esm = await import('@lucide/hono');
  const cjs = require('@lucide/hono');

  for (const { Camera } of [esm, cjs]) {
    const html = String(jsx(Camera, { size: 32 }));

    assert.match(html, /^<svg /);
    assert.match(html, /class="lucide lucide-camera"/);
    assert.match(html, /width="32"/);
    assert.match(html, /aria-hidden="true"/);
  }
});
