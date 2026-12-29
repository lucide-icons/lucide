import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Font } from 'fonteditor-core';
import { expect, it } from 'vitest';
import { buildFont } from './buildFont.ts';

it('writes the rounded outline bounds and bearings into the generated font', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'lucide-font-'));
  const inputDir = path.join(dir, 'icons');
  const targetDir = path.join(dir, 'font');
  const codePoint = 57400;

  try {
    await mkdir(inputDir);
    await writeFile(
      path.join(inputDir, 'inset.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M5 4h12v14H5z"/></svg>',
    );
    await buildFont({
      inputDir,
      targetDir,
      fontName: 'lucide',
      classNamePrefix: 'icon',
      codePoints: { inset: codePoint },
      startUnicode: codePoint,
    });

    const ttf = await readFile(path.join(targetDir, 'lucide.ttf'));
    const font = Font.create(ttf, { type: 'ttf' }).get();
    const glyph = font.glyf[font.cmap[codePoint]];
    const points = glyph.contours.flat();
    const xs = points.map(({ x }) => x);
    const ys = points.map(({ y }) => y);
    const xMin = Math.min(...xs);

    expect(xMin).toBeGreaterThan(0);
    expect(glyph).toMatchObject({
      xMin,
      yMin: Math.min(...ys),
      xMax: Math.max(...xs),
      yMax: Math.max(...ys),
      leftSideBearing: xMin,
      advanceWidth: font.head.unitsPerEm,
    });
    expect(font['OS/2'].sTypoLineGap).toBe(0);
    expect(font['OS/2'].usWinAscent).toBe(font.hhea.ascent);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
