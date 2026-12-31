/**
 * Returns the default class names of an icon: `lucide`, `lucide-<name>`, then `lucide-<alias>`
 * for each alias. Empty names and aliases are left out.
 *
 * @param {object} icon The icon's name and aliases.
 * @param {string} defaultClass Replaces the `lucide` class. An empty string leaves it out.
 * @returns {string[]} The class names
 */
export const getIconClassNames = (
  icon: { name?: string; aliases?: string[] },
  defaultClass?: string | null,
): string[] => [
  ...(defaultClass ?? 'lucide').split(/\s+/).filter(Boolean),
  ...[icon.name, ...(icon.aliases ?? [])]
    .filter((name): name is string => typeof name === 'string' && name.trim() !== '')
    .map((name) => `lucide-${name}`),
];
