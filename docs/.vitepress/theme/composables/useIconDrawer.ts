import { nextTick, onMounted, ref } from 'vue';
import { useRouter, type Router } from 'vitepress';
import { SELECTED_PARAM, getDrawerIconName, toHref } from '../utils/iconDrawerUrl';

// Below this width there is no room for the drawer, icons open their detail page instead.
export const DRAWER_MEDIA_QUERY = '(min-width: 53.75rem)';

const OVERVIEW_PATH = '/icons/';
const OVERVIEW_PATHS = [OVERVIEW_PATH, '/icons/categories'];

// Shared by the overview pages and the router hook. Only changes in the browser.
const activeIconName = ref<string | null>(null);

const canShowDrawer = () => window.matchMedia(DRAWER_MEDIA_QUERY).matches;

/**
 * Swaps the current page for the icons overview with the drawer open. The URL passes through
 * the overview, but ends up as the drawer URL again.
 */
async function openDrawerOnOverview(router: Router, drawerUrl: URL, iconName: string) {
  // The drawer can only show an external icon when its library is selected
  const [library, name] = iconName.split(':');
  if (name && !drawerUrl.searchParams.getAll('library').includes(library)) {
    drawerUrl.searchParams.append('library', library);
  }

  const overviewUrl = new URL(drawerUrl);
  overviewUrl.pathname = OVERVIEW_PATH;
  overviewUrl.searchParams.delete(SELECTED_PARAM);

  await router.go(toHref(overviewUrl), { replace: true });
  await nextTick();

  // The visitor went somewhere else in the meantime
  if (window.location.pathname !== OVERVIEW_PATH) return;

  window.history.replaceState(window.history.state, '', toHref(drawerUrl));
  activeIconName.value = iconName;
}

/**
 * Keeps the drawer in sync with the URL for every navigation, including Back and Forward.
 * Called once from `enhanceApp`.
 */
export function setupIconDrawer(router: Router) {
  if (import.meta.env.SSR) return;

  let isInitialLoad = true;

  router.onBeforePageLoad = (href) => {
    // The first page has to match the static HTML, see `useIconDrawerRedirect`
    if (isInitialLoad) {
      isInitialLoad = false;
      return;
    }

    const url = new URL(href, window.location.origin);
    const iconName = getDrawerIconName(url);
    const isOnOverview = OVERVIEW_PATHS.includes(router.route.path);

    if (iconName && canShowDrawer()) {
      if (isOnOverview) {
        activeIconName.value = iconName;
      } else {
        void openDrawerOnOverview(router, url, iconName);
      }
      return false;
    }

    const wasOpen = !!activeIconName.value;
    activeIconName.value = null;

    // Only the drawer closes, so keep the page and its scroll position
    if (wasOpen && isOnOverview && url.pathname === router.route.path && !url.hash) return false;
  };
}

/**
 * For the icon detail pages: a visit that starts on `?selected` gets the static detail page,
 * and moves on to the overview from there.
 */
export function useIconDrawerRedirect() {
  const router = useRouter();

  onMounted(() => {
    const url = new URL(window.location.href);
    const iconName = getDrawerIconName(url);

    if (iconName && canShowDrawer()) {
      void openDrawerOnOverview(router, url, iconName);
    }
  });
}

export default function useIconDrawer() {
  return { activeIconName };
}
