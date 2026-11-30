import { describe, expect, inject, it } from 'vitest';

// Hydration key values differ by design: `Icon` renders each element through `For` and
// `Dynamic`, which add levels to its key.
const withoutHydrationKeys = (html: string) => html.replace(/ _hk=[^\s>]+/g, '');

describe('Server rendering', () => {
  const cases = inject('ssrCases');

  it('renders every sample case', () => {
    expect(cases.length).toBeGreaterThan(100);
  });

  it.each(cases.map((c) => [c.name, c] as const))(
    '%s matches Icon',
    (_, { compiled, reference }) => {
      expect(compiled).toContain('<svg');
      expect(withoutHydrationKeys(compiled)).toBe(withoutHydrationKeys(reference));
    },
  );

  describe('with children', () => {
    const childCases = inject('ssrChildCases');

    it.each(childCases.map((c) => [c.name, c] as const))(
      '%s matches Icon',
      (_, { compiled, reference }) => {
        expect(withoutHydrationKeys(compiled)).toBe(withoutHydrationKeys(reference));
      },
    );

    it('renders children after the icon elements', () => {
      const { compiled } = childCases.find((c) => c.name === 'house: several children')!;

      expect(withoutHydrationKeys(compiled)).toMatch(
        /<path [^>]*><\/path><title>Home<\/title><desc>A house<\/desc><circle [^>]*><\/circle><\/svg>$/,
      );
    });

    it('escapes text children', () => {
      const { compiled } = childCases.find((c) => c.name === 'house: an expression child')!;

      expect(compiled).toContain('Home &amp; &lt;garden>');
    });
  });

  it('keys as many elements for hydration as Icon', () => {
    for (const { compiled, reference } of [...cases, ...inject('ssrChildCases')]) {
      expect(compiled.match(/_hk=/g)).toHaveLength(reference.match(/_hk=/g)!.length);
    }
  });

  it('does not render a key attribute', () => {
    for (const { compiled } of cases) expect(compiled).not.toMatch(/ key=/);
  });
});
