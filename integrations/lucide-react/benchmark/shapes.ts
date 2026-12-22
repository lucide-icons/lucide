import { createElement } from 'react';
import type { LucideShapeRenderer } from 'lucide-react';

/** The ways an icon can render its shapes, from no callback to the most work per shape. */
export const shapeRenderers = {
  none: undefined,
  fallback: () => undefined,
  replacement: ({ tag, props }) => createElement<object>(tag, props),
  wrapping: ({ element }) => createElement('g', null, element),
} satisfies Record<string, LucideShapeRenderer | undefined>;

export type ShapeRendererName = keyof typeof shapeRenderers;
