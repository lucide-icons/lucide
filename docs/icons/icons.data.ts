import * as iconDetails from '../.vitepress/data/iconDetails/index.ts';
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
            aliases: aliases
              .map((alias) => (typeof alias === 'string' ? alias : alias?.name))
              .filter((alias): alias is string => Boolean(alias)),
            createdRelease,
            awaitingRelease,
            fromFork,
          }),
        )
        .filter(isVisibleIcon),
    };
  },
};
