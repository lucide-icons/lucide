import type { PluginConfig } from 'svgo';

/**
 * The SVGO plugins that decide what an optimized icon looks like.
 *
 * Shared by `pnpm optimize` (see `processSvg.mts`) and the `svg/optimized` ESLint rule (see
 * `eslint.config.js`), so that what is linted is exactly what optimizing produces.
 */
const svgoPlugins: PluginConfig[] = [
  {
    name: 'preset-default',
    params: {
      overrides: {
        convertShapeToPath: false,
        mergePaths: false,
      },
    },
  },
];

export default svgoPlugins;
