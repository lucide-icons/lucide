// @vitest-environment node

import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('only uses the client directive for DynamicIcon, so icons work in Server Components', () => {
  const clientModules = readdirSync('./src')
    .filter((fileName) => fileName.endsWith('.ts'))
    .filter((fileName) => /^['"]use client['"];$/m.test(readFileSync(`./src/${fileName}`, 'utf8')));

  expect(clientModules).toEqual(['DynamicIcon.ts']);
  expect(readFileSync('./src/DynamicIcon.ts', 'utf8')).toMatch(/^'use client';\n/);
});
