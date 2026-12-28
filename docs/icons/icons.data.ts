import * as iconDetails from '../.vitepress/data/iconDetails/index.ts';
import { getSearchAliases } from '../.vitepress/lib/searchAliases.ts';
import { isVisibleIcon } from '../.vitepress/lib/releasedIcons.ts';

export default {
  async load() {
    return {
      icons: Object.entries(iconDetails)
        .map(
          ([
            ,
            { name, iconNode, popularity, createdRelease, awaitingRelease, aliases = [], fromFork },
          ]) => ({
            name,
            iconNode,
            popularity: popularity?.count ?? 0,
            aliases: getSearchAliases(name, aliases),
            createdRelease,
            awaitingRelease,
            fromFork,
          }),
        )
        .filter(isVisibleIcon),
    };
  },
};
