import { createElement, forwardRef } from 'react';
import { getIconProps } from './iconProps';
import { renderShapes } from './renderShapes';
import type { LucideIcon, LucideIconNode, LucideProps } from './types';

/**
 * Creates the component of a generated icon.
 *
 * It runs once per icon, when its module loads. Sharing the component body this way keeps bundles
 * smaller than repeating it in every icon.
 *
 * @internal Not exported from the package. Use `Icon` to render a custom icon.
 */
export default function createIcon(
  displayName: string,
  classes: string,
  shapes: readonly LucideIconNode[],
): LucideIcon {
  const Component = forwardRef<SVGSVGElement, LucideProps>((props, ref) => {
    const { attributes, vectorEffect, renderShape, children } = getIconProps(props, classes);

    return createElement(
      'svg',
      { ref, ...attributes },
      renderShapes(shapes, vectorEffect, renderShape),
      children,
    );
  });

  Component.displayName = displayName;

  return Component;
}
