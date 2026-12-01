import type { Router } from 'vitepress';

declare global {
  interface Window {
    __VP_HASH_MAP__?: Record<string, string>;
  }
}

const RELOAD_KEY = 'lucide:deploy-reload';
// Skip recovery if we already reloaded this recently, so a broken deploy can't cause a reload loop.
const RELOAD_GUARD_MS = 10_000;

function hardNavigate(href: string) {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY));
    if (last && Date.now() - last < RELOAD_GUARD_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // sessionStorage can be blocked; reloading once is still better than a broken app.
  }
  window.location.href = href;
  return true;
}

/**
 * Recovers tabs that outlived their deploy. The `__vdpl` cookie is shared by the whole browser,
 * so a newer page load re-pins it and an old tab's lazy chunks can 404.
 *
 * - A failed `__vitePreload` (component chunk) reloads the page.
 * - When a page chunk fails, VitePress fetches the new `hashmap.json` and loads the new deploy's
 *   page chunk into the old app, which mixes two theme and framework copies. We detect that swap
 *   before the retry and do a full page load instead.
 */
export function setupDeployRecovery(router: Router) {
  if (import.meta.env.SSR || import.meta.env.DEV) return;

  window.addEventListener('vite:preloadError', (event) => {
    if (hardNavigate(window.location.href)) event.preventDefault();
  });

  const initialHashMap = window.__VP_HASH_MAP__;
  const previous = router.onBeforePageLoad;

  router.onBeforePageLoad = async (href) => {
    if (window.__VP_HASH_MAP__ !== initialHashMap && hardNavigate(href)) return false;
    return previous?.(href);
  };
}
