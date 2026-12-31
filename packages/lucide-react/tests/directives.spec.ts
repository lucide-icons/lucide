// @ts-ignore
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const readFirstLine = (fileName: string) =>
  readFileSync(`./src/${fileName}`, 'utf8').split('\n')[0];

describe('client directives', () => {
  it.each(['DynamicIcon.ts', 'context.ts'])(
    'uses a valid React client directive in %s',
    (fileName) => {
      expect(readFirstLine(fileName)).toBe("'use client';");
    },
  );

  // Icons only read a context when `LucideProvider` is used, so they also render in Server Components.
  it.each(['Icon.ts', 'getIconProps.ts', 'renderShapes.ts', 'lucideProps.ts', 'icons/house.tsx'])(
    'has no client directive in %s',
    (fileName) => {
      expect(readFileSync(`./src/${fileName}`, 'utf8')).not.toMatch(/['"]use client['"]/);
    },
  );
});
