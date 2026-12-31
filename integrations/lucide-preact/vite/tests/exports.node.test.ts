import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';

// The browser suite resolves lucide-preact through Vite. These checks use Node's own resolver,
// which is what a server runtime sees when it renders a Preact app.

const require = createRequire(import.meta.url);

const resolved = (file: string) => {
  assert.ok(existsSync(file), `${file} does not exist`);
  return file.replaceAll('\\', '/');
};

test('the root entry resolves to the ESM bundle for import and the CommonJS bundle for require', () => {
  assert.match(
    resolved(fileURLToPath(import.meta.resolve('lucide-preact'))),
    /\/lucide-preact\/dist\/esm\/lucide-preact\.mjs$/,
  );
  assert.match(
    resolved(require.resolve('lucide-preact')),
    /\/lucide-preact\/dist\/cjs\/lucide-preact\.js$/,
  );
});

test('the resolved entries load and render an icon with context on the server', async () => {
  const esm = await import('lucide-preact');
  const cjs: typeof esm = require('lucide-preact');

  for (const { Camera, LucideProvider } of [esm, cjs]) {
    const html = renderToString(
      h(LucideProvider, { color: 'purple', children: h(Camera, { size: 32 }) }),
    );

    assert.match(html, /^<svg /);
    assert.match(html, /class="lucide lucide-camera"/);
    assert.match(html, /width="32"/);
    assert.match(html, /stroke="purple"/);
    assert.match(html, /aria-hidden="true"/);
  }
});
