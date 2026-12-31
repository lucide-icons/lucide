import { beforeEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import renderIconShowcase from '../src/iconShowcase';

beforeEach(() => {
  document.body.innerHTML = '<div id="root"></div>';
  renderIconShowcase(document.getElementById('root')!);
});

test('renders Lucide public APIs in a real browser', async () => {
  const staticIcon = page.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  expect(staticIcon.element()).toBeInstanceOf(SVGSVGElement);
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

  const canonicalIcon = page.getByTestId('canonical-icon');
  const aliasIcon = page.getByTestId('alias-icon');
  await expect.element(canonicalIcon).toBeVisible();
  await expect.element(aliasIcon).toBeVisible();
  expect(aliasIcon.element().innerHTML).toBe(canonicalIcon.element().innerHTML);

  const iconNodeIcon = page.getByTestId('icon-node-icon');
  await expect.element(iconNodeIcon).toBeVisible();
  expect(iconNodeIcon.element().querySelector('path')?.getAttribute('d')).toBe('M4 12h16');

  const labelledIcon = page.getByTestId('labelled-icon');
  await expect.element(labelledIcon).toBeVisible();
  await expect.element(labelledIcon).toHaveAttribute('aria-label', 'Labelled circle');
  await expect.element(labelledIcon).not.toHaveAttribute('aria-hidden');

  const elementIcon = page.getByTestId('element-icon');
  await expect.element(elementIcon).toBeVisible();
  await expect.element(elementIcon).toHaveAttribute('width', '32');
});

test('applies nameAttr and attrs to the icons of a single createIcons call', async () => {
  const nameAttrIcon = page.getByTestId('name-attr-icon');
  await expect.element(nameAttrIcon).toBeVisible();
  await expect.element(nameAttrIcon).toHaveClass('lucide-house', 'shared-icon');
  await expect.element(nameAttrIcon).toHaveAttribute('stroke', 'purple');
  await expect.element(nameAttrIcon).toHaveAttribute('stroke-width', '3');

  await expect.element(page.getByTestId('static-icon')).not.toHaveClass('shared-icon');
});

test('replaces icons inside templates and shadow roots', async () => {
  const templateIcon = page.getByTestId('template-icon');
  await expect.element(templateIcon).toBeVisible();
  expect(templateIcon.element()).toBeInstanceOf(SVGSVGElement);

  const { shadowRoot } = document.getElementById('shadow-host')!;
  const shadowIcon = shadowRoot?.querySelector('[data-testid="shadow-icon"]');
  expect(shadowIcon).toBeInstanceOf(SVGSVGElement);
  expect(shadowIcon?.getBoundingClientRect().width).toBe(24);
});
