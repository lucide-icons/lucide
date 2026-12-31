import type { ApplicationRef } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { App } from '../src/app/app';
import { appConfig } from '../src/app/app.config';

let appRef: ApplicationRef;

// Bootstraps the application the way `main.ts` does, so its providers are covered too.
beforeEach(async () => {
  document.body.innerHTML = '<app-root></app-root>';
  appRef = await bootstrapApplication(App, appConfig);
});

afterEach(() => {
  appRef.destroy();
});

test('renders Lucide public APIs in a real browser', async () => {
  const staticIcon = page.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  await expect.element(staticIcon).toHaveAttribute('width', '24');
  await expect.element(staticIcon).toHaveAttribute('height', '24');
  await expect.element(staticIcon).toHaveAttribute('viewBox', '0 0 24 24');
  await expect.element(staticIcon).toHaveAttribute('stroke-width', '1.5');
  await expect.element(staticIcon).toHaveAttribute('aria-hidden', 'true');
  await expect.element(staticIcon).toHaveClass('lucide', 'lucide-camera');

  const customIcon = page.getByTestId('custom-icon');
  await expect.element(customIcon).toBeVisible();
  await expect.element(customIcon).toHaveAttribute('width', '48');
  await expect.element(customIcon).toHaveAttribute('height', '48');
  await expect.element(customIcon).toHaveAttribute('stroke', 'red');
  await expect.element(customIcon).toHaveAttribute('stroke-width', '4');
  await expect.element(customIcon).toHaveClass('consumer-icon');
  expect(customIcon.element().querySelector('path')?.getAttribute('vector-effect')).toBe(
    'non-scaling-stroke',
  );

  const providerIcon = page.getByTestId('provider-icon');
  await expect.element(providerIcon).toHaveAttribute('width', '32');
  await expect.element(providerIcon).toHaveAttribute('stroke', 'purple');
  await expect.element(providerIcon).toHaveAttribute('stroke-width', '3');
});

test('renders provided icons by canonical, alias and custom name', async () => {
  const canonicalIcon = page.getByTestId('canonical-icon');
  const aliasIcon = page.getByTestId('alias-icon');
  await expect.element(canonicalIcon).toBeVisible();
  await expect.element(aliasIcon).toBeVisible();
  expect(canonicalIcon.element().children.length).toBeGreaterThan(0);
  expect(aliasIcon.element().innerHTML).toBe(canonicalIcon.element().innerHTML);

  const iconNodeIcon = page.getByTestId('icon-node-icon');
  await expect.element(iconNodeIcon).toBeVisible();
  expect(iconNodeIcon.element().querySelector('path')?.getAttribute('d')).toBe('M4 12h16');
});

test('exposes labelled icons to assistive technologies', async () => {
  const labelledIcon = page.getByTestId('labelled-icon');
  await expect.element(labelledIcon).toBeVisible();
  await expect.element(labelledIcon).toHaveAttribute('aria-label', 'Labelled circle');
  await expect.element(labelledIcon).not.toHaveAttribute('aria-hidden', 'true');

  await expect
    .element(page.getByRole('img', { name: 'This is my house' }))
    .toHaveAttribute('data-testid', 'titled-icon');
});

test('swaps a dynamic icon when its signal changes', async () => {
  const dynamicIcon = page.getByTestId('dynamic-icon');
  await expect.element(dynamicIcon).toHaveClass('lucide-circle-check');

  await page.getByRole('button', { name: 'Toggle' }).click();
  await expect.element(dynamicIcon).toHaveClass('lucide-circle-x');
  await expect.element(dynamicIcon).not.toHaveClass('lucide-circle-check');
});
