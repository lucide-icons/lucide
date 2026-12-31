import { beforeEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import renderIconShowcase from '../src/iconShowcase';

beforeEach(async () => {
  document.body.innerHTML = '<div id="root"></div>';
  await renderIconShowcase(document.getElementById('root')!);
});

test('builds icons that render in a real browser', async () => {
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

  const labelledIcon = page.getByTestId('labelled-icon');
  await expect.element(labelledIcon).toBeVisible();
  await expect.element(labelledIcon).toHaveAttribute('aria-label', 'Labelled "circle"');
  await expect.element(labelledIcon).not.toHaveAttribute('aria-hidden');

  const canonicalIcon = page.getByTestId('canonical-icon');
  const aliasIcon = page.getByTestId('alias-icon');
  await expect.element(canonicalIcon).toBeVisible();
  expect(canonicalIcon.element()).toBeInstanceOf(SVGSVGElement);
  expect(aliasIcon.element().innerHTML).toBe(canonicalIcon.element().innerHTML);

  await expect.element(page.getByTestId('subpath-icon')).toBeVisible();

  const iconDataIcon = page.getByTestId('icon-data-icon');
  await expect.element(iconDataIcon).toHaveClass('lucide-consumer-line');
  expect(iconDataIcon.element().querySelector('path')?.getAttribute('d')).toBe('M4 12h16');

  await expect.element(page.getByTestId('icon-node')).toHaveTextContent('svg 32 true');
});

test('builds a data URI that the browser decodes as an image', async () => {
  const image = page.getByTestId('data-uri-icon').element() as HTMLImageElement;
  await image.decode();
  expect(image.naturalWidth).toBe(32);
  expect(image.naturalHeight).toBe(32);
});

test('imports icons by canonical and alias name', async () => {
  await expect.element(page.getByTestId('dynamic-circle')).toHaveClass('lucide-circle');

  const aliasIcon = page.getByTestId('dynamic-edit-2');
  await expect.element(aliasIcon).toBeVisible();
  expect(aliasIcon.element().innerHTML).toBe(
    page.getByTestId('canonical-icon').element().innerHTML,
  );
});
