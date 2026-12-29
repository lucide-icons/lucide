/**
 * Converts string to kebab case
 *
 * @param {string} value
 * @returns {string} A kebabized string
 */
export const toKebabCase = (value: string): string => {
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return value;

  return (value.match(/\d+[xX]\d+|\d+[a-z](?=$|[A-Z])|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? [])
    .join('-')
    .toLowerCase();
};
