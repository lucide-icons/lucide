export const DRAWER_PARAM = 'open-drawer';

const ICON_PATH = /^\/icons\/(?:([^/]+)\/)?([^/]+)$/;

/**
 * Serializes a URL, keeping `?open-drawer` a bare flag. `URLSearchParams` rewrites it to
 * `?open-drawer=` whenever any other param is changed.
 */
export function toHref(url: URL) {
  const search = url.search.replace(/([?&]open-drawer)=(?=&|$)/, '$1');

  return `${url.pathname}${search}${url.hash}`;
}

/**
 * Returns the icon whose drawer should be open for `url`, as `name` or `library:name`, or
 * `null` when the URL is not a drawer URL.
 */
export function getDrawerIconName(url: URL) {
  if (!url.searchParams.has(DRAWER_PARAM) || url.pathname === '/icons/categories') return null;

  const match = url.pathname.match(ICON_PATH);
  if (!match) return null;

  const [, library, name] = match;
  return library ? `${library}:${name}` : name;
}
