import developmentBundle from 'lucide/dist/umd/lucide.js?url';
import productionBundle from 'lucide/dist/umd/lucide.min.js?url';
import { afterEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';

// These are the files a page loads from a CDN, with a classic script tag and no bundler. The UMD
// build differs from the others: `createIcons()` falls back to every icon when none are passed.

const globals = window as unknown as { lucide?: typeof import('lucide') };

const loadScript = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.append(script);
  });

afterEach(() => {
  document.head.querySelectorAll('script[src*="/umd/"]').forEach((script) => script.remove());
  document.body.innerHTML = '';
  delete globals.lucide;
});

test.each([
  ['development', developmentBundle],
  ['production', productionBundle],
])('the %s bundle exposes a global that replaces icons without an icons option', async (_, src) => {
  expect(globals.lucide).toBeUndefined();
  await loadScript(src);

  document.body.innerHTML = `
    <i data-lucide="volume-2" data-testid="cdn-icon" class="my-class"></i>
    <i data-lucide="edit-2" data-testid="cdn-alias-icon"></i>
  `;
  globals.lucide!.createIcons();

  const icon = page.getByTestId('cdn-icon');
  await expect.element(icon).toBeVisible();
  expect(icon.element()).toBeInstanceOf(SVGSVGElement);
  await expect.element(icon).toHaveClass('lucide', 'lucide-volume-2', 'my-class');

  const aliasIcon = page.getByTestId('cdn-alias-icon');
  await expect.element(aliasIcon).toBeVisible();
  expect(aliasIcon.element()).toBeInstanceOf(SVGSVGElement);
});
