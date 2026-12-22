import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { routeTree } from '../src/routeTree.gen';

test('renders Lucide public APIs and survives router navigation', async () => {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ['/'] }),
    routeTree,
  });
  const screen = await render(<RouterProvider router={router} />);

  const staticIcon = screen.getByTestId('static-icon');
  await expect.element(staticIcon).toBeVisible();
  await expect.element(staticIcon).toHaveAttribute('width', '32');
  await expect.element(staticIcon).toHaveAttribute('height', '32');
  await expect.element(staticIcon).toHaveAttribute('viewBox', '0 0 24 24');
  await expect.element(staticIcon).toHaveAttribute('aria-hidden', 'true');

  const customIcon = screen.getByTestId('custom-icon');
  await expect.element(customIcon).toBeVisible();
  await expect.element(customIcon).toHaveAttribute('width', '48');
  await expect.element(customIcon).toHaveAttribute('height', '48');
  await expect.element(customIcon).toHaveAttribute('stroke', 'red');
  await expect.element(customIcon).toHaveAttribute('stroke-width', '4');
  await expect.element(customIcon).toHaveClass('consumer-icon');

  const customIconChildren = Array.from(customIcon.element().children);
  expect(customIconChildren.length).toBeGreaterThan(0);
  for (const child of customIconChildren) {
    expect(child.getAttribute('vector-effect')).toBe('non-scaling-stroke');
  }

  const globalIcon = screen.getByTestId('global-icon');
  await expect.element(globalIcon).toHaveAttribute('width', '32');
  await expect.element(globalIcon).toHaveAttribute('stroke', 'purple');
  await expect.element(globalIcon).toHaveAttribute('stroke-width', '3');

  const aliasIcon = screen.getByTestId('alias-icon');
  const canonicalIcon = screen.getByTestId('canonical-icon');
  await expect.element(aliasIcon).toBeVisible();
  await expect.element(canonicalIcon).toBeVisible();
  expect(aliasIcon.element().innerHTML).toBe(canonicalIcon.element().innerHTML);

  const shapes = Array.from(screen.getByTestId('shape-icon').element().children);
  expect(shapes.map(({ tagName }) => tagName)).toEqual(['path', 'g']);
  await expect.element(screen.getByTestId('lens')).toBeVisible();
  expect(screen.getByTestId('lens').element().innerHTML).toBe(
    staticIcon.element().querySelector('circle')!.outerHTML,
  );

  const dynamicIcon = screen.getByTestId('dynamic-icon');
  await expect.element(dynamicIcon).toBeVisible();
  await expect.element(dynamicIcon).toHaveAttribute('aria-label', 'Dynamic circle');
  await expect.element(dynamicIcon).not.toHaveAttribute('aria-hidden');

  await screen.getByRole('link', { name: 'About' }).click();
  await expect.element(screen.getByTestId('route-icon')).toBeVisible();
});
