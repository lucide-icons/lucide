import { expect, test } from 'vitest';
import { render } from 'vitest-browser-preact';
import App from '../src/App';

test('renders Lucide public APIs in a real browser', async () => {
  const screen = await render(<App />);

  const staticIcon = screen.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  await expect.element(staticIcon).toHaveAttribute('width', '24');
  await expect.element(staticIcon).toHaveAttribute('height', '24');
  await expect.element(staticIcon).toHaveAttribute('viewBox', '0 0 24 24');
  await expect.element(staticIcon).toHaveAttribute('aria-hidden', 'true');

  const customIcon = screen.getByTestId('custom-icon');
  await expect.element(customIcon).toBeVisible();
  await expect.element(customIcon).toHaveAttribute('width', '48');
  await expect.element(customIcon).toHaveAttribute('height', '48');
  await expect.element(customIcon).toHaveAttribute('stroke', 'red');
  await expect.element(customIcon).toHaveAttribute('stroke-width', '2');
  await expect.element(customIcon).toHaveClass('consumer-icon');

  const providerIcon = screen.getByTestId('provider-icon');
  await expect.element(providerIcon).toHaveAttribute('width', '32');
  await expect.element(providerIcon).toHaveAttribute('stroke', 'purple');
  await expect.element(providerIcon).toHaveAttribute('stroke-width', '3');

  const aliasIcon = screen.getByTestId('alias-icon');
  const canonicalIcon = screen.getByTestId('canonical-icon');
  await expect.element(aliasIcon).toBeVisible();
  await expect.element(canonicalIcon).toBeVisible();
  expect(aliasIcon.element().innerHTML).toBe(canonicalIcon.element().innerHTML);

  const iconNodeIcon = screen.getByTestId('icon-node-icon');
  await expect.element(iconNodeIcon).toBeVisible();
  expect(iconNodeIcon.element().querySelector('path')?.getAttribute('d')).toBe('M4 12h16');

  const labelledIcon = screen.getByTestId('labelled-icon');
  await expect.element(labelledIcon).toBeVisible();
  await expect.element(labelledIcon).toHaveAttribute('aria-label', 'Labelled circle');
  await expect.element(labelledIcon).not.toHaveAttribute('aria-hidden');
});
