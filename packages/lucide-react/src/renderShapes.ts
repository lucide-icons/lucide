import { createElement, Fragment, type Key, type ReactElement } from 'react';
import type { LucideShape, LucideShapeRenderer, SVGAttributes } from './types';

type ShapeAttributes = Readonly<SVGAttributes>;

/** A shape of an icon. `attributes` may hold a React `key`. */
type ShapeTuple = readonly [tag: string, attributes: ShapeAttributes, ...rest: unknown[]];

type ShapeMapper = (shape: ShapeTuple, index: number) => ReactElement | null;

/**
 * The shape passed to `renderShape`, made for one call of it.
 *
 * It is a class because of `element`: a getter in an object literal is set up again for every
 * shape, which takes longer than creating the element it is meant to avoid.
 */
class Shape {
  // `declare`, because the build turns other field declarations into `defineProperty` calls.
  declare readonly tag: string;
  declare readonly props: ShapeAttributes;
  declare readonly index: number;
  declare private readonly key: Key | null;
  declare private original?: ReactElement;

  constructor(tag: string, props: ShapeAttributes, index: number, key: Key | null) {
    this.tag = tag;
    this.props = props;
    this.index = index;
    this.key = key;
    this.original = undefined;
  }

  // Created on first access, so replaced and hidden shapes don't pay for it.
  get element(): ReactElement {
    return (this.original ??= createElement(this.tag, { ...this.props, key: this.key }));
  }
}

const keepAttributes = (attributes: ShapeAttributes) => attributes;

/**
 * Renders the shapes of an icon in one pass, through `renderShape` when it is set.
 *
 * @param shapes The shapes in source order. They are shared between renders and never changed.
 * @param vectorEffect The `vectorEffect` for every shape that doesn't have its own.
 * @param renderShape The consumer's callback.
 * @param toAttributes Converts the attributes of custom icon data. Generated icons are converted
 * when they are built, so they leave this out.
 */
export default function renderShapes(
  shapes: readonly ShapeTuple[],
  vectorEffect?: SVGAttributes['vectorEffect'],
  renderShape?: LucideShapeRenderer,
  toAttributes = keepAttributes,
) {
  const sharedAttributes = vectorEffect && { vectorEffect };

  // A `key` in the attributes replaces the index.
  const createShape: ShapeMapper = ([tag, attributes], index) =>
    createElement(tag, { key: index, ...sharedAttributes, ...toAttributes(attributes) });

  const createShapeRenderer =
    (render: LucideShapeRenderer): ShapeMapper =>
    ([tag, attributes], index) => {
      const { key, ...props } = {
        key: index as Key,
        ...sharedAttributes,
        ...toAttributes(attributes),
      };

      const shape = new Shape(tag, props, index, key);
      const result = render(shape as unknown as LucideShape);

      if (result === undefined) return shape.element;
      if (result === null) return null;

      // Holds the shape's position in the list without adding an element to the SVG.
      return createElement(Fragment, { key }, result);
    };

  return shapes.map(renderShape ? createShapeRenderer(renderShape) : createShape);
}
