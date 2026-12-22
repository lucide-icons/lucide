export const SELECTED_PARAM = 'selected';

const ICON_PATH = /^\/icons\/(?:([^/]+)\/)?([^/]+)$/;

/**
 * Serializes a URL, keeping `?selected` a bare flag. `URLSearchParams` rewrites it to
 * `?selected=` whenever any other param is changed.
 */
export function toHref(url: URL) {
  const search = url.search.replace(/([?&]selected)=(?=&|$)/, '$1');

  return `${url.pathname}${search}${url.hash}`;
}

/**
 * Returns the icon whose drawer should be open for `url`, as `name` or `library:name`, or
 * `null` when the URL is not a drawer URL.
 */
export function getDrawerIconName(url: URL) {
  if (!url.searchParams.has(SELECTED_PARAM) || url.pathname === '/icons/categories') return null;

  const match = url.pathname.match(ICON_PATH);
  if (!match) return null;

  const [, library, name] = match;
  return library ? `${library}:${name}` : name;
}
