import { expect } from 'vitest';

/**
 * Asserts that `current` holds the very nodes in `expected`, in order. `toEqual` would compare
 * structure only, so a re-created copy of the markup would pass it.
 */
export function expectSameNodes(current: Iterable<Node>, expected: Iterable<Node>) {
  const currentNodes = [...current];
  const expectedNodes = [...expected];

  expect(currentNodes).toHaveLength(expectedNodes.length);
  currentNodes.forEach((node, i) => expect(node).toBe(expectedNodes[i]));
}
