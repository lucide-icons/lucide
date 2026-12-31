import { describe, it, expect } from 'vitest';
import { getIconClassNames } from '../src/utils/getIconClassNames';

describe('getIconClassNames', () => {
  it('returns `lucide`, then the name and alias class names in order', () => {
    expect(getIconClassNames({ name: 'house', aliases: ['home'] })).toEqual([
      'lucide',
      'lucide-house',
      'lucide-home',
    ]);
  });

  it('leaves out empty names and aliases', () => {
    expect(getIconClassNames({ name: '', aliases: ['', '  ', 'home'] })).toEqual([
      'lucide',
      'lucide-home',
    ]);
  });

  it('returns only `lucide` for an icon without name or aliases', () => {
    expect(getIconClassNames({})).toEqual(['lucide']);
  });

  it('replaces `lucide` with the default class', () => {
    const house = { name: 'house' };

    expect(getIconClassNames(house, 'icon')).toEqual(['icon', 'lucide-house']);
    expect(getIconClassNames(house, ' icon  my-icon ')).toEqual([
      'icon',
      'my-icon',
      'lucide-house',
    ]);
    expect(getIconClassNames(house, '')).toEqual(['lucide-house']);
    expect(getIconClassNames(house, undefined)).toEqual(['lucide', 'lucide-house']);
    expect(getIconClassNames(house, null)).toEqual(['lucide', 'lucide-house']);
  });
});
