import { createElement, Fragment, type ReactElement } from 'react';
import type { LucideIconNode, LucideShape, LucideShapeRenderer, LucideShapeTag } from './types';

type VectorEffect = LucideShape['props']['vectorEffect'];

// A record rather than a list, so TypeScript reports a tag that is missing here.
const shapeTags: Record<LucideShapeTag, true> = {
  path: true,
  circle: true,
  ellipse: true,
  line: true,
  polyline: true,
  polygon: true,
  rect: true,
};

function createNode(
  [tag, attributes, children]: LucideIconNode,
  index: number,
  vectorEffect: VectorEffect,
): ReactElement {
  return createElement(
    tag,
    vectorEffect ? { key: index, vectorEffect, ...attributes } : { key: index, ...attributes },
    children?.map((child, childIndex) => createNode(child, childIndex, vectorEffect)),
  );
}

function createCustomNode(
  node: LucideIconNode,
  index: number,
  vectorEffect: VectorEffect,
  renderShape: LucideShapeRenderer,
): ReactElement | null {
  const [tag, { key, ...attributes }] = node;

  // Custom icons can contain other elements, such as groups. Those are not shapes.
  if (!(tag in shapeTags)) {
    return createNode(node, index, vectorEffect);
  }

  let original: ReactElement | undefined;

  const shape = {
    tag,
    index,
    props: vectorEffect ? { vectorEffect, ...attributes } : attributes,
    // A getter, so shapes that are replaced or hidden never create their original element.
    get element() {
      return (original ??= createNode(node, index, vectorEffect));
    },
  } as LucideShape;

  const result = renderShape(shape);

  if (result === undefined) {
    return shape.element;
  }

  // The fragment keys the result without adding an element to the SVG.
  return result === null ? null : createElement(Fragment, { key: key ?? index }, result);
}

/**
 * Creates the React elements of an icon's shapes.
 *
 * @param shapes The shapes of the icon, in source order.
 * @param vectorEffect The vector effect to apply to each shape.
 * @param renderShape Customizes how a shape is rendered.
 */
export function renderShapes(
  shapes: readonly LucideIconNode[],
  vectorEffect?: VectorEffect,
  renderShape?: LucideShapeRenderer,
): (ReactElement | null)[] {
  return shapes.map(
    renderShape
      ? (node, index) => createCustomNode(node, index, vectorEffect, renderShape)
      : (node, index) => createNode(node, index, vectorEffect),
  );
}
