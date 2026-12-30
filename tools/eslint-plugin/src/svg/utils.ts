import type { Located } from './parser.ts';

/** Format a list of names for a message: `<path>, <line>` or `"fill", "stroke"`. */
export const list = (names: string[], format: (name: string) => string) =>
  names.map(format).join(', ');

export const asTag = (name: string) => `<${name}>`;
export const quoted = (name: string) => `"${name}"`;

/**
 * The range to remove to take an attribute out of `text`, including the whitespace in front of it
 * so no gap is left behind.
 */
export const removalRange = (text: string, attribute: Located): [number, number] => {
  let start = attribute.range[0];
  while (/\s/.test(text[start - 1])) start--;
  return [start, attribute.range[1]];
};
