import { beforeEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
// Astro components only render on the server, so this suite checks the page `astro build` wrote.
import html from '../dist/index.html?raw';

beforeEach(() => {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  document.body.replaceChildren(...body.childNodes);
});

test('renders Lucide public APIs in a real browser', async () => {
  const staticIcon = page.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  await expect.element(staticIcon).toHaveAttribute('width', '24');
  await expect.element(staticIcon).toHaveAttribute('height', '24');
  await expect.element(staticIcon).toHaveAttribute('viewBox', '0 0 24 24');
  await expect.element(staticIcon).toHaveAttribute('aria-hidden', 'true');
  await expect.element(staticIcon).toHaveClass('lucide', 'lucide-camera');

  const customIcon = page.getByTestId('custom-icon');
  await expect.element(customIcon).toBeVisible();
  await expect.element(customIcon).toHaveAttribute('width', '48');
  await expect.element(customIcon).toHaveAttribute('height', '48');
  await expect.element(customIcon).toHaveAttribute('stroke', 'red');
  await expect.element(customIcon).toHaveAttribute('stroke-width', '4');
  await expect.element(customIcon).toHaveClass('consumer-icon');
  expect(customIcon.element().firstElementChild?.getAttribute('vector-effect')).toBe(
    'non-scaling-stroke',
  );

  await expect.element(page.getByTestId('subpath-icon')).toBeVisible();

  const canonicalIcon = page.getByTestId('canonical-icon');
  const aliasIcon = page.getByTestId('alias-icon');
  await expect.element(canonicalIcon).toBeVisible();
  await expect.element(aliasIcon).toBeVisible();
  expect(aliasIcon.element().innerHTML).toBe(canonicalIcon.element().innerHTML);

  const iconNodeIcon = page.getByTestId('icon-node-icon');
  await expect.element(iconNodeIcon).toBeVisible();
  expect(iconNodeIcon.element().querySelector('path')?.getAttribute('d')).toBe('M4 12h16');

  const createdIcon = page.getByTestId('created-icon');
  await expect.element(createdIcon).toBeVisible();
  await expect.element(createdIcon).toHaveClass('lucide-consumer-line');
});

test('exposes labelled icons to assistive technologies', async () => {
  const labelledIcon = page.getByTestId('labelled-icon');
  await expect.element(labelledIcon).toBeVisible();
  await expect.element(labelledIcon).toHaveAttribute('aria-label', 'Labelled circle');
  await expect.element(labelledIcon).not.toHaveAttribute('aria-hidden');

  await expect
    .element(page.getByRole('img', { name: 'This is my house' }))
    .toHaveAttribute('data-testid', 'slot-icon');
});
