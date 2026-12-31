import type { Category, IconEntity } from '../theme/types.ts';
import { INITIAL_GRID_ITEMS, sortByPopularity } from '../theme/utils/iconGrid.ts';

type GridIcon = Pick<IconEntity, 'name' | 'popularity'>;

/**
 * Names of the icons that /icons/ and /icons/categories render before the grid has measured
 * itself. They keep their icon node so they are drawn right away, without waiting for the sprite.
 */
export const getInitialIconNames = (
  icons: GridIcon[],
  categories: Pick<Category, 'name'>[],
  iconCategories: Record<string, string[]>,
) => {
  const overviewIcons = sortByPopularity(icons).slice(0, INITIAL_GRID_ITEMS);
  const categoryIcons = categories
    .flatMap(({ name }) => icons.filter((icon) => iconCategories[icon.name]?.includes(name)))
    .slice(0, INITIAL_GRID_ITEMS);

  return new Set([...overviewIcons, ...categoryIcons].map(({ name }) => name));
};
