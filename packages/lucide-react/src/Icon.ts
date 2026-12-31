import { createElement, forwardRef } from 'react';
import { getIconClassNames, mergeClasses } from '@lucide/shared';
import getIconProps from './getIconProps';
import renderShapes from './renderShapes';
import toReactAttributes from './toReactAttributes';
import type { LucideIconData, LucideIconNode, LucideProps } from './types';

type IconComponentProps = LucideProps &
  (
    | {
        iconNode: LucideIconNode[];
        icon?: never;
      }
    | {
        icon: LucideIconData;
        iconNode?: never;
      }
  );

/**
 * Lucide icon component
 *
 * Renders custom icons, `@lucide/icons` data and `@lucide/lab` icons. It takes the same props as
 * the generated icon components.
 *
 * @component Icon
 * @param {object} props
 * @param {string} props.color - The color of the icon
 * @param {number} props.size - The size of the icon
 * @param {number} props.strokeWidth - The stroke width of the icon
 * @param {boolean} props.nonScalingStroke - Whether to use non scaling strokes
 * @param {string} props.className - The class name of the icon
 * @param {string} props.defaultClass - Replaces the `lucide` class of the icon
 * @param {LucideShapeRenderer} props.renderShape - Animates, replaces, wraps or hides a shape
 * @param {ReactNode} props.children - Extra content, rendered after the shapes of the icon
 * @param {LucideIconData} props.icon - The icon data of the icon
 * @param {LucideIconNode[]} props.iconNode - The icon node of the icon
 *
 * @returns {ForwardRefExoticComponent} LucideIcon
 */
const Icon = forwardRef<SVGSVGElement, IconComponentProps>(
  ({ iconNode = [], icon = { node: iconNode }, ...props }, ref) => {
    const { attributes, vectorEffect, renderShape, children } = getIconProps(
      props,
      mergeClasses(...getIconClassNames(icon)),
      `0 0 ${icon.size ?? icon.width ?? 24} ${icon.size ?? icon.height ?? 24}`,
    );

    return createElement(
      'svg',
      { ref, ...attributes },
      renderShapes(icon.node, vectorEffect, renderShape, toReactAttributes),
      children,
    );
  },
);

export default Icon;
