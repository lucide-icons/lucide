'use client';

import { createElement, forwardRef } from 'react';
import { getIconClassNames, mergeClasses } from '@lucide/shared';
import { LucideIconData, LucideIconNode, LucideProps } from './types';
import { getLucideConfig } from './config';
import { useLucideContext } from './context';
import { getIconProps } from './iconProps';
import { renderShapes } from './renderShapes';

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
 * @component Icon
 * @param {object} props
 * @param {string} props.color - The color of the icon
 * @param {number} props.size - The size of the icon
 * @param {number} props.strokeWidth - The stroke width of the icon
 * @param {boolean} props.nonScalingStroke - Whether to use non scaling strokes
 * @param {string} props.className - The class name of the icon
 * @param {LucideShapeRenderer} props.renderShape - Customizes how each shape is rendered
 * @param {LucideIconNode[]} props.children - The children of the icon
 * @param {LucideIconNode[]} props.iconNode - The icon node of the icon
 *
 * @returns {ForwardRefExoticComponent} LucideIcon
 */
const Icon = forwardRef<SVGSVGElement, IconComponentProps>(
  ({ iconNode = [], icon = { node: iconNode, size: 24 }, ...props }, ref) => {
    const context = useLucideContext();
    const config = getLucideConfig();

    const { attributes, vectorEffect, renderShape, children } = getIconProps(
      props,
      mergeClasses(...getIconClassNames(icon)),
      `0 0 ${icon.size ?? icon.width ?? 24} ${icon.size ?? icon.height ?? 24}`,
      // TODO: Remove together with `LucideProvider`, which takes precedence over `setLucideProps`.
      {
        size: context.size ?? config.size,
        color: context.color ?? config.color,
        strokeWidth: context.strokeWidth ?? config.strokeWidth,
        nonScalingStroke: context.nonScalingStroke ?? config.nonScalingStroke,
        className: mergeClasses(config.className, context.className),
      },
    );

    return createElement(
      'svg',
      { ref, ...attributes },
      renderShapes(icon.node, vectorEffect, renderShape),
      children,
    );
  },
);

export default Icon;
