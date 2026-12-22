import { createElement, forwardRef } from 'react';
import { buildLucideIconForReact } from '@lucide/shared';
import { LucideIconData, LucideIconNode, LucideProps } from './types';
import { getIconBuildParams } from './resolveLucideIcon';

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
 * Renders an icon from an icon node at run time. The generated icon components write their
 * elements as JSX instead (see `resolveLucideIcon`); use this for custom icon nodes such as
 * `@lucide/lab` icons.
 *
 * @component Icon
 * @param {object} props
 * @param {string} props.color - The color of the icon
 * @param {number} props.size - The size of the icon
 * @param {number} props.strokeWidth - The stroke width of the icon
 * @param {boolean} props.nonScalingStroke - Whether to use non scaling strokes
 * @param {string} props.className - The class name of the icon
 * @param {LucideIconNode[]} props.children - The children of the icon
 * @param {LucideIconNode[]} props.iconNode - The icon node of the icon
 *
 * @returns {ForwardRefExoticComponent} LucideIcon
 */
const Icon = forwardRef<SVGSVGElement, IconComponentProps>(
  (
    {
      iconNode = [],
      icon = {
        node: iconNode,
        aliases: [],
        size: 24,
      },
      ...props
    },
    ref,
  ) => {
    const { children } = props;

    const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(
      icon,
      getIconBuildParams(props),
    );

    return createElement(
      name,
      {
        ref,
        ...svgAttributes,
      },
      [
        ...builtIconNode.map(([tag, attrs]) => createElement(tag, attrs)),
        ...(Array.isArray(children) ? children : [children]),
      ],
    );
  },
);

export default Icon;
