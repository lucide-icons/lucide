import {
  Camera,
  type LucideShape,
  type LucideShapeProps,
  type LucideShapeRenderer,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { ComponentProps } from 'react';
import { expect, expectTypeOf, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import {
  BouncingLens,
  DrawnPenTool,
  PulsingWifi,
  ShutterIcon,
  TiltingCamera,
} from '../src/animations';

const styleOf = (element: Element) => (element as SVGElement).style;

test('animates only the camera lens', async () => {
  const screen = await render(<ShutterIcon data-testid="icon" />);
  const [body, lens] = Array.from(screen.getByTestId('icon').element().children);

  await vi.waitFor(() => expect(styleOf(lens).transform).toMatch(/^scale\(0\.\d+/));
  await vi.waitFor(() => expect(styleOf(lens).transform).toBe('none'));
  expect(body.getAttributeNames()).toEqual(['d']);
});

test('wraps the lens in a moving group', async () => {
  const screen = await render(<BouncingLens data-testid="icon" />);
  const [body, group] = Array.from(screen.getByTestId('icon').element().children);

  expect(body.tagName).toBe('path');
  expect(group.tagName).toBe('g');
  expect(group.firstElementChild!.tagName).toBe('circle');
  await vi.waitFor(() => expect(styleOf(group).transform).toMatch(/^translateY\(-/));
});

test('draws every shape', async () => {
  const screen = await render(<DrawnPenTool data-testid="icon" />);
  const shapes = Array.from(screen.getByTestId('icon').element().children);

  expect(new Set(shapes.map(({ tagName }) => tagName))).toEqual(new Set(['path', 'circle']));
  shapes.forEach((shape) => expect(shape.getAttribute('pathLength')).toBe('1'));
  await vi.waitFor(
    () => shapes.forEach((shape) => expect(getComputedStyle(shape).opacity).toBe('1')),
    { timeout: 4000 },
  );
});

test('pulses the waves and holds the dot still', async () => {
  const screen = await render(<PulsingWifi data-testid="icon" />);
  const [dot, ...waves] = Array.from(screen.getByTestId('icon').element().children);

  expect(waves).toHaveLength(3);
  await vi.waitFor(
    () => waves.forEach((wave) => expect(Number(getComputedStyle(wave).opacity)).toBeLessThan(0.9)),
    { timeout: 4000 },
  );
  expect(dot.getAttributeNames()).toEqual(['d']);
});

test('animates the whole icon', async () => {
  const screen = await render(<TiltingCamera />);
  const icon = screen.getByTestId('tilting-camera');

  await expect.element(icon).toHaveAttribute('width', '48');
  await vi.waitFor(() => expect(styleOf(icon.element()).transform).toBe('rotate(12deg)'));
});

test('types the shape props so they spread into Motion components', () => {
  type CircleShape = Extract<LucideShape, { tag: 'circle' }>;

  expectTypeOf<CircleShape['props']>().toEqualTypeOf<LucideShapeProps<'circle'>>();
  expectTypeOf<LucideShapeProps<'circle'>>().toExtend<ComponentProps<typeof motion.circle>>();
  expectTypeOf<LucideShapeProps<'ellipse'>>().toExtend<ComponentProps<typeof motion.ellipse>>();
  expectTypeOf<LucideShapeProps<'line'>>().toExtend<ComponentProps<typeof motion.line>>();
  expectTypeOf<LucideShapeProps<'path'>>().toExtend<ComponentProps<typeof motion.path>>();
  expectTypeOf<LucideShapeProps<'polygon'>>().toExtend<ComponentProps<typeof motion.polygon>>();
  expectTypeOf<LucideShapeProps<'polyline'>>().toExtend<ComponentProps<typeof motion.polyline>>();
  expectTypeOf<LucideShapeProps<'rect'>>().toExtend<ComponentProps<typeof motion.rect>>();
  expectTypeOf<ComponentProps<typeof Camera>['renderShape']>().toEqualTypeOf<
    LucideShapeRenderer | undefined
  >();
});
