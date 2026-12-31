import { beforeEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import renderIconShowcase from '../src/iconShowcase';

beforeEach(() => {
  document.body.innerHTML = '<div id="root"></div>';
  renderIconShowcase(document.getElementById('root')!);
});

test('renders the SVG strings', async () => {
  const icon = page.getByTestId('string-icon').element().querySelector('svg');
  await expect.element(icon).toBeVisible();
  await expect.element(icon).toHaveAttribute('width', '24');
  await expect.element(icon).toHaveAttribute('height', '24');
  await expect.element(icon).toHaveAttribute('viewBox', '0 0 24 24');
  await expect.element(icon).toHaveClass('lucide', 'lucide-camera');

  const canonicalIcon = page.getByTestId('canonical-icon').element().querySelector('svg');
  const aliasIcon = page.getByTestId('alias-icon').element().querySelector('svg');
  expect(aliasIcon?.innerHTML).toBeTruthy();
  expect(aliasIcon?.innerHTML).toBe(canonicalIcon?.innerHTML);
});

test('loads an SVG file as an image and as a CSS background', async () => {
  const image = page.getByTestId('image-icon').element() as HTMLImageElement;
  await image.decode();
  expect(image.naturalWidth).toBe(24);
  expect(image.naturalHeight).toBe(24);

  const { backgroundImage } = getComputedStyle(page.getByTestId('background-icon').element());
  const [, backgroundUrl] = backgroundImage.match(/^url\("(.+)"\)$/) ?? [];
  const background = new Image();
  background.src = backgroundUrl;
  await background.decode();
  expect(background.naturalWidth).toBe(24);
});

test.each(['sprite-icon', 'sprite-alias-icon'])('draws %s from the inlined sprite', (testId) => {
  const icon = page.getByTestId(testId).element() as SVGSVGElement;

  // A `<use>` that points at a symbol the sprite doesn't have draws nothing, so its box is empty.
  const { width, height } = icon.getBBox();
  expect(width).toBeGreaterThan(0);
  expect(height).toBeGreaterThan(0);
});
