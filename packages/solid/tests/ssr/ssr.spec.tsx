import { describe, expect, inject, it } from 'vitest';

// Hydration keys differ by design: `Icon` gives every child its own key, while a compiled
// template only keys the `<svg>`.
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

  it('keys only the svg element for hydration', () => {
    const house = cases.find((c) => c.name === 'house: default')!;

    expect(house.compiled.match(/_hk=/g)).toHaveLength(1);
    expect(house.reference.match(/_hk=/g)!.length).toBeGreaterThan(1);
  });

  it('does not render a key attribute', () => {
    for (const { compiled } of cases) expect(compiled).not.toMatch(/ key=/);
  });
});
