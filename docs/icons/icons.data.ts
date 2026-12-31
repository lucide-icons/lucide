import * as iconDetails from '../.vitepress/data/iconDetails/index.ts';
import iconMetaData from '../.vitepress/data/iconMetaData.ts';
import { getAllCategoryFiles } from '../.vitepress/lib/categories.ts';
import { getInitialIconNames } from '../.vitepress/lib/initialIcons.ts';
import { isVisibleIcon } from '../.vitepress/lib/releasedIcons.ts';
import type { IconNode } from '../.vitepress/theme/types.ts';

// The keys only matter to React, leaving them out makes the page data a lot smaller.
const withoutKeys = (iconNode: IconNode): IconNode =>
  iconNode.map(([name, { key, ...attrs }]) => [name, attrs]);

export default {
  async load() {
    const icons = Object.values(iconDetails)
      .map(
        ({
          name,
          iconNode,
          popularity,
          createdRelease,
          awaitingRelease,
          aliases = [],
          fromFork,
        }) => ({
          name,
          iconNode,
          popularity: popularity?.count ?? 0,
          aliases: aliases
            .map((alias) => (typeof alias === 'string' ? alias : alias?.name))
            .filter((alias): alias is string => Boolean(alias)),
          createdRelease,
          awaitingRelease,
          fromFork,
        }),
      )
      .filter(isVisibleIcon);

    const initialIconNames = getInitialIconNames(
      icons,
      getAllCategoryFiles(),
      Object.fromEntries(
        Object.entries(iconMetaData).map(([name, { categories }]) => [name, categories]),
      ),
    );

    return {
      // The other icons are drawn from the sprite, see `IconItem.vue`
      icons: icons.map(({ iconNode, ...icon }) =>
        initialIconNames.has(icon.name) ? { ...icon, iconNode: withoutKeys(iconNode) } : icon,
      ),
    };
  },
};
