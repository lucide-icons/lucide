import { nextTick } from 'vue';
import type { Router } from 'vitepress';
import { OpenPanel, type TrackHandlerPayload } from '@openpanel/web';

const clientId = import.meta.env.VITE_OPENPANEL_CLIENT_ID;

/**
 * Query params that may reach OpenPanel. OpenPanel stores every param of the page URL with
 * each event, so anything else (an email, the waitlist `contactId`, ad click ids) is dropped.
 */
const ALLOWED_QUERY_PARAMS = new Set([
  'search',
  'focus',
  'library',
  'product',
  'status',
  'ref',
  'via',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
]);

/**
 * Removes every query param that isn't in `ALLOWED_QUERY_PARAMS` from a lucide.dev URL.
 * Other sites' URLs (the referrer of an outside visit) keep only their origin and path.
 */
export function sanitizeUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return value;
  }

  if (url.origin !== window.location.origin) {
    url.search = '';
  } else {
    for (const key of [...url.searchParams.keys()]) {
      if (!ALLOWED_QUERY_PARAMS.has(key)) url.searchParams.delete(key);
    }
  }

  // Anchors like `#installation` stay; a hash holding key=value pairs could carry a token.
  if (url.hash.includes('=')) url.hash = '';

  return url.href;
}

/**
 * Runs on every payload right before it is sent, including queued ones, and cleans the
 * page URL and referrer the SDK adds to each event.
 */
function sanitizePayload(payload: TrackHandlerPayload) {
  if (payload.type !== 'track') return true;

  const properties = payload.payload.properties;
  if (!properties) return true;

  for (const key of ['__path', '__referrer']) {
    if (typeof properties[key] === 'string') {
      properties[key] = sanitizeUrl(properties[key]);
    }
  }

  return true;
}

/**
 * Shared OpenPanel instance, only created in the browser and when a client ID is configured.
 * Page views are tracked from the VitePress router (see `setupTracking`) instead of
 * `trackScreenViews`, so the page title is already updated when the event is sent.
 */
export const op =
  !import.meta.env.SSR && clientId
    ? new OpenPanel({
        clientId,
        apiUrl: 'https://insights.lucide.dev/api',
        trackScreenViews: false,
        trackOutgoingLinks: false,
        trackAttributes: false,
        filter: sanitizePayload,
      })
    : undefined;

type TrackProperties = Record<string, unknown>;

/**
 * Track a custom event. No-op during SSR or when OpenPanel isn't configured.
 */
export function track(name: string, properties?: TrackProperties) {
  op?.track(name, properties);
}

const debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Track an event only once the input settles, e.g. while dragging a slider.
 * Calls sharing the same `key` replace each other until `delay` has passed.
 */
export function trackDebounced(
  key: string,
  name: string,
  properties?: TrackProperties,
  delay = 1000,
) {
  if (!op) return;

  clearTimeout(debounceTimers.get(key));
  debounceTimers.set(
    key,
    setTimeout(() => {
      debounceTimers.delete(key);
      track(name, properties);
    }, delay),
  );
}

// Only one scroll depth event per page leave: closing a tab fires visibilitychange, pagehide
// and beforeunload. Starts as sent, because VitePress also calls onBeforeRouteChange for the
// initial page load.
let scrollDepthSent = true;

/**
 * Track how far (in percent) the visitor scrolled down the current page.
 * Sends at most once until `resetScrollDepth` is called.
 */
function trackScrollDepth() {
  if (scrollDepthSent) return;
  scrollDepthSent = true;

  const { scrollHeight, clientHeight } = document.documentElement;
  const scrollable = scrollHeight - clientHeight;
  const percent = scrollable > 0 ? Math.round((window.scrollY / scrollable) * 100) : 100;

  track('scroll_depth', { percent });
}

/**
 * Allow the next page leave to be tracked again, e.g. after a route change.
 */
function resetScrollDepth() {
  scrollDepthSent = false;
}

/**
 * Hooks page views, scroll depth and the home hero actions up to the VitePress router and
 * the browser. Called once from `enhanceApp`.
 */
export function setupTracking(router: Router) {
  // Track before the route changes, VitePress resets the scroll position for the new page.
  router.onBeforeRouteChange = () => {
    if (!import.meta.env.SSR) trackScrollDepth();
  };

  router.onAfterRouteChange = () => {
    resetScrollDepth();
    // Wait for VitePress to update the document title before tracking the page view.
    return nextTick(() => op?.screenView());
  };

  if (import.meta.env.SSR) return;

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      trackScrollDepth();
    } else {
      resetScrollDepth();
    }
  });
  window.addEventListener('pagehide', trackScrollDepth);
  window.addEventListener('beforeunload', trackScrollDepth);

  // The hero actions and nav items are rendered by VitePress from the page frontmatter and
  // site config, so clicks on them are picked up with a delegated listener.
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;

    const heroLink = target?.closest?.('.VPHero .actions a');
    if (heroLink) {
      track('home_hero_click', { text: heroLink.textContent?.trim() });
    }

    if (target?.closest?.('.VPNav a[href="/mcp"]')) {
      track('early_access_click', { product: 'mcp' });
    }
  });
}
