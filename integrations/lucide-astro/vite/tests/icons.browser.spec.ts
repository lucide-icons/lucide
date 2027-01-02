import { expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { fixturePath } from '../src/fixturePath';

const load = async (path: string) => {
  const response = await fetch(path);

  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toContain('text/html');

  const { body } = new DOMParser().parseFromString(await response.text(), 'text/html');

  document.body.replaceChildren(...body.childNodes);
};

test('renders Lucide icons with the Astro Vite plugin', async () => {
  await load(fixturePath);

  const staticIcon = page.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  await expect.element(staticIcon).toHaveAttribute('width', '24');
  await expect.element(staticIcon).toHaveAttribute('height', '24');
  await expect.element(staticIcon).toHaveAttribute('viewBox', '0 0 24 24');
  await expect.element(staticIcon).toHaveAttribute('aria-hidden', 'true');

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

  const aliasIcon = page.getByTestId('alias-icon');
  const canonicalIcon = page.getByTestId('canonical-icon');
  await expect.element(aliasIcon).toBeVisible();
  await expect.element(canonicalIcon).toBeVisible();
  expect(aliasIcon.element().innerHTML).toBe(canonicalIcon.element().innerHTML);

  const labelledIcon = page.getByTestId('labelled-icon');
  await expect.element(labelledIcon).toBeVisible();
  await expect.element(labelledIcon).toHaveAttribute('aria-label', 'Labelled circle');
  await expect.element(labelledIcon).not.toHaveAttribute('aria-hidden');

  const slottedIcon = page.getByTestId('slotted-icon');
  await expect.element(slottedIcon).toBeVisible();
  expect(slottedIcon.element().querySelector('title')?.textContent).toBe('Slot title');

  await expect.element(page.getByTestId('icon-component')).toBeVisible();

  await expect.element(page.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');

  await load(`${fixturePath}/about`);
  await expect.element(page.getByTestId('route-icon')).toBeVisible();
});
