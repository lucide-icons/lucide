/**
 * lint-staged splits these commands on spaces, so every path needs quotes.
 *
 * @param {string[]} filenames
 * @returns {string}
 */
const quotePaths = (filenames) => filenames.map((filename) => `"${filename}"`).join(' ');

/** @satisfies {import('lint-staged').Config} */
const config = {
  'icons/*.svg': (filenames) => [
    'node ./scripts/optimizeStagedSvgs.mts',
    'node ./scripts/generateNextJSAliases.mts',
    `prettier --write ${quotePaths(filenames)}`,
    // After formatting, so only what Prettier can't fix is left to report.
    `eslint ${quotePaths(filenames)}`,
  ],
  'icons/*.json': (filenames) => [
    `eslint ${quotePaths(filenames)}`,
    `cspell --no-progress ${quotePaths(filenames)}`,
    `prettier --write ${quotePaths(filenames)}`,
  ],
  'categories/*.json': (filenames) => [
    `eslint ${quotePaths(filenames)}`,
    `cspell --no-progress ${quotePaths(filenames)}`,
    `prettier --write ${quotePaths(filenames)}`,
  ],
  'groups/*.json': (filenames) => [
    `eslint ${quotePaths(filenames)}`,
    `cspell --no-progress ${quotePaths(filenames)}`,
    `prettier --write ${quotePaths(filenames)}`,
  ],
};

export default config;
