/**
 * Returns the default class names of an icon: `lucide`, `lucide-<name>`, then `lucide-<alias>`
 * for each alias. Empty names and aliases are left out.
 *
 * @param {object} icon The icon's name and aliases.
 * @returns {string[]} The class names
 */
export const getIconClassNames = (icon: { name?: string; aliases?: string[] }): string[] => [
  'lucide',
  'lucide-icon',
  ...[icon.name, ...(icon.aliases ?? [])]
    .filter((name): name is string => typeof name === 'string' && name.trim() !== '')
    .map((name) => `lucide-${name}`),
];
