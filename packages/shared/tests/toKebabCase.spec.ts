import { describe, it, expect } from 'vitest';
import { toKebabCase } from '../src/utils/toKebabCase';

describe('toKebabCase', () => {
  it('should convert camelCase to kebab-case', () => {
    expect(toKebabCase('camelCase')).toBe('camel-case');
  });

  it('should convert PascalCase to kebab-case', () => {
    expect(toKebabCase('PascalCase')).toBe('pascal-case');
  });

  it('should handle strings with numbers', () => {
    expect(toKebabCase('test123String')).toBe('test-123-string');
  });

  it.each([
    'already-kebab-case',
    'rotate-3d',
    'grid-3x3',
    'arrow-down-a-z',
    'grid-2x2-plus',
    'axis-3d',
    'arrow-down-01',
  ])('should preserve already kebab-case input %s', (value) => {
    expect(toKebabCase(value)).toBe(value);
  });

  it('should still convert mixed-case inputs containing hyphens', () => {
    expect(toKebabCase('camelCase-input')).toBe('camel-case-input');
    expect(toKebabCase('Grid-3x3')).toBe('grid-3x3');
    expect(toKebabCase('Grid-3X3')).toBe('grid-3x3');
  });

  it('should handle single lowercase word', () => {
    expect(toKebabCase('word')).toBe('word');
  });

  it('should handle consecutive capital letters such as single-letter icon prefixes and mixed numbers', () => {
    expect(toKebabCase('AArrowDown')).toBe('a-arrow-down');
    expect(toKebabCase('AArrowUp')).toBe('a-arrow-up');
    expect(toKebabCase('ALargeSmall')).toBe('a-large-small');
    expect(toKebabCase('XLineTop')).toBe('x-line-top');
    expect(toKebabCase('Grid3X3')).toBe('grid-3x3');
    expect(toKebabCase('Grid3x3')).toBe('grid-3x3');
    expect(toKebabCase('Grid2X2Plus')).toBe('grid-2x2-plus');
    expect(toKebabCase('ArrowDownAZ')).toBe('arrow-down-a-z');
    expect(toKebabCase('ArrowDown01')).toBe('arrow-down-01');
    expect(toKebabCase('Clock12')).toBe('clock-12');
  });

  it.each([
    ['Rotate3d', 'rotate-3d'],
    ['Axis3d', 'axis-3d'],
    ['Move3d', 'move-3d'],
    ['FileAxis3d', 'file-axis-3d'],
    ['Scale3d', 'scale-3d'],
  ])('should keep the digit and trailing letter of %s together', (value, expected) => {
    expect(toKebabCase(value)).toBe(expected);
  });

  it('should handle empty string', () => {
    expect(toKebabCase('')).toBe('');
  });
});
