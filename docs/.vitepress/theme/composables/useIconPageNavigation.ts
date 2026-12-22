import { useRouter } from 'vitepress';

/**
 * Opening the icon drawer already puts the URL of the icon page in the address bar, without
 * going through the router. The router ignores navigation to the current URL, so put back the
 * URL of the page that is actually rendered before opening the icon page.
 */
export default function useIconPageNavigation() {
  const { go, route } = useRouter();

  return function goToIconPage(path: string) {
    if (window.location.pathname !== route.path) {
      const url = new URL(window.location.href);
      url.pathname = route.path;
      window.history.replaceState(window.history.state, '', url);
    }

    return go(path);
  };
}
