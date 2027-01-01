import { describe, it, expect } from 'vitest';
import buildLucideIconNode from '../src/build/buildLucideIconNode';
import type { LucideIconData, LucideIconNode } from '../src/build/types';

const icon = { name: 'circle', size: 24, node: [] };

const strokeWidthOf = (params: Parameters<typeof buildLucideIconNode>[1]) =>
  buildLucideIconNode(icon, params)[1]['stroke-width'];

describe('buildLucideIconNode absoluteStrokeWidth', () => {
  it('scales the stroke width for numeric sizes', () => {
    expect(strokeWidthOf({ absoluteStrokeWidth: true, strokeWidth: 2, size: 48 })).toBe(1);
  });

  it('falls back to the unscaled width for a CSS unit size', () => {
    expect(strokeWidthOf({ absoluteStrokeWidth: true, strokeWidth: 2, size: '1em' })).toBe(2);
  });

  it('falls back to the unscaled width for a non-numeric stroke width', () => {
    expect(strokeWidthOf({ absoluteStrokeWidth: true, strokeWidth: '1em', size: 48 })).toBe('1em');
  });

  it('falls back to the unscaled width for a zero size', () => {
    expect(strokeWidthOf({ absoluteStrokeWidth: true, strokeWidth: 2, size: 0 })).toBe(2);
  });

  it('leaves the stroke width alone when not absolute', () => {
    expect(strokeWidthOf({ strokeWidth: 2, size: 48 })).toBe(2);
  });
});

describe('buildLucideIconNode nonScalingStroke', () => {
  const shapes: LucideIconNode[] = [
    ['path', { d: 'M1 1h8' }],
    ['circle', { r: 2, 'vector-effect': 'none' }],
  ];
  const groupedIcon: LucideIconData = { node: [['g', { transform: 'scale(2)' }, shapes]] };

  it('applies the effect inside groups and respects explicit overrides', () => {
    const [, , children] = buildLucideIconNode(groupedIcon, { nonScalingStroke: true });

    expect(children?.[0][2]).toEqual([
      ['path', { d: 'M1 1h8', 'vector-effect': 'non-scaling-stroke' }],
      ['circle', { r: 2, 'vector-effect': 'none' }],
    ]);
  });

  it('leaves grouped shapes unchanged by default', () => {
    expect(buildLucideIconNode(groupedIcon)[2]).toEqual(groupedIcon.node);
  });
});
