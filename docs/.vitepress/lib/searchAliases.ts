// These terms are only for icon search. They don't create package exports or redirects.
const searchTerms = new Map([
  ['printer', 'print'],
  ['triangle-exclamation-point', 'warning'],
  ['x', 'close'],
]);

export function getSearchAliases(name: string, aliases: readonly (string | { name: string })[]) {
  const names = aliases
    .map((alias) => (typeof alias === 'string' ? alias : alias?.name))
    .filter((alias): alias is string => Boolean(alias));

  const term = searchTerms.get(name);
  if (term && !names.includes(term)) {
    names.push(term);
  }

  return names;
}
