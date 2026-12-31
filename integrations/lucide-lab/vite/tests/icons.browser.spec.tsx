import { sausage } from '@lucide/lab';
import { expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import App from '../src/App';
import renderVanillaIcons from '../src/renderVanillaIcons';

const tagNames = (element: Element) => Array.from(element.children, ({ tagName }) => tagName);
const sausageTagNames = sausage.map(([tagName]) => tagName);

test('renders lab icons with the Icon component of lucide-react', async () => {
  const screen = await render(<App />);

  const staticIcon = screen.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  await expect.element(staticIcon).toHaveAttribute('width', '24');
  await expect.element(staticIcon).toHaveAttribute('viewBox', '0 0 24 24');
  await expect.element(staticIcon).toHaveAttribute('aria-hidden', 'true');
  expect(tagNames(staticIcon.element())).toEqual(sausageTagNames);

  const customIcon = screen.getByTestId('custom-icon');
  await expect.element(customIcon).toBeVisible();
  await expect.element(customIcon).toHaveAttribute('width', '48');
  await expect.element(customIcon).toHaveAttribute('stroke', 'red');
  await expect.element(customIcon).toHaveAttribute('stroke-width', '4');
  await expect.element(customIcon).toHaveClass('consumer-icon');

  const providerIcon = screen.getByTestId('provider-icon');
  await expect.element(providerIcon).toHaveAttribute('width', '32');
  await expect.element(providerIcon).toHaveAttribute('stroke', 'purple');
});

test('renders lab icons with lucide', async () => {
  const root = document.createElement('div');
  document.body.append(root);
  renderVanillaIcons(root);

  const replacedIcon = page.getByTestId('replaced-icon');
  await expect.element(replacedIcon).toBeVisible();
  expect(replacedIcon.element()).toBeInstanceOf(SVGSVGElement);
  await expect.element(replacedIcon).toHaveClass('lucide-whisk');

  const elementIcon = page.getByTestId('element-icon');
  await expect.element(elementIcon).toBeVisible();
  expect(tagNames(elementIcon.element())).toEqual(sausageTagNames);

  root.remove();
});
