/**
 * Converts string to kebab case
 *
 * @param {string} value
 * @returns {string} A kebabized string
 */
export const toKebabCase = (value: string): string =>
  // `\d+[dD](?![a-z])` keeps names like `rotate-3d` intact instead of splitting them into `3-d`
  (value.match(/\d+[xX]\d+|\d+[dD](?![a-z])|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? [])
    .join('-')
    .toLowerCase();
