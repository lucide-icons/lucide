import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../src/App';

test('renders Lucide public APIs with react-native-svg in a real browser', async () => {
  const screen = await render(<App />);

  const staticIcon = screen.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  expect(staticIcon.element()).toBeInstanceOf(SVGSVGElement);
  await expect.element(staticIcon).toHaveAttribute('width', '24');
  await expect.element(staticIcon).toHaveAttribute('height', '24');
  await expect.element(staticIcon).toHaveAttribute('viewBox', '0 0 24 24');

  const customIcon = screen.getByTestId('custom-icon');
  await expect.element(customIcon).toBeVisible();
  await expect.element(customIcon).toHaveAttribute('width', '48');
  await expect.element(customIcon).toHaveAttribute('height', '48');
  await expect.element(customIcon).toHaveAttribute('stroke', 'red');
  await expect.element(customIcon).toHaveAttribute('stroke-width', '4');

  // The shapes repeat the presentation attributes, since OTA bundles don't inherit them.
  const customShape = customIcon.element().querySelector('path')!;
  expect(customShape.getAttribute('stroke')).toBe('red');
  expect(customShape.getAttribute('stroke-width')).toBe('4');
  expect(customShape.getAttribute('vector-effect')).toBe('non-scaling-stroke');

  const providerIcon = screen.getByTestId('provider-icon');
  await expect.element(providerIcon).toHaveAttribute('width', '32');
  await expect.element(providerIcon).toHaveAttribute('stroke', 'purple');
  await expect.element(providerIcon).toHaveAttribute('stroke-width', '3');

  await expect.element(screen.getByTestId('icons-entry-icon')).toBeVisible();
  await expect.element(screen.getByTestId('subpath-icon')).toBeVisible();

  const canonicalIcon = screen.getByTestId('canonical-icon');
  const aliasIcon = screen.getByTestId('alias-icon');
  await expect.element(canonicalIcon).toBeVisible();
  await expect.element(aliasIcon).toBeVisible();
  expect(aliasIcon.element().innerHTML).toBe(canonicalIcon.element().innerHTML);

  const iconNodeIcon = screen.getByTestId('icon-node-icon');
  await expect.element(iconNodeIcon).toBeVisible();
  expect(iconNodeIcon.element().querySelector('path')?.getAttribute('d')).toBe('M4 12h16');

  const labelledIcon = screen.getByTestId('labelled-icon');
  await expect.element(labelledIcon).toBeVisible();
  await expect.element(labelledIcon).toHaveAttribute('aria-label', 'Labelled circle');
  await expect.element(labelledIcon).not.toHaveAttribute('aria-hidden');
});

// Known bug: the icons pass `aria-hidden` as the string 'true', and react-native-web only applies the
// boolean. Turn this into a regular test once decorative icons are hidden on the web.
test.fails('hides decorative icons from assistive technologies', async () => {
  const screen = await render(<App />);

  const staticIcon = screen.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  expect(staticIcon.element().getAttribute('aria-hidden')).toBe('true');
});

test('calls onPress once when an icon is pressed', async () => {
  const screen = await render(<App />);

  await expect.element(screen.getByTestId('presses')).toHaveTextContent('0');
  await screen.getByTestId('pressable-icon').click();
  await expect.element(screen.getByTestId('presses')).toHaveTextContent('1');
});
