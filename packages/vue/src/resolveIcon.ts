import { buildLucideIconNode, hasA11yProp, isEmptyString, toKebabCase } from '@lucide/shared';
import type { LucideIconData, LucideProps } from './types';
import type { useLucideProps } from './context';

export type IconProps<Data extends LucideIconData = LucideIconData> =
  | {
      icon: Data;
      iconNode?: never;
      'icon-node'?: never;
    }
  | {
      icon?: never;
      iconNode: Data['node'];
      'icon-node'?: never;
      name: string;
    }
  | {
      icon?: never;
      iconNode?: never;
      'icon-node': Data['node'];
      name: string;
    };

/**
 * Uses the first value that is set, so an explicit `false` overrides the provider.
 * An empty string (a valueless attribute) counts as `true`.
 */
const resolveBooleanProp = (...values: unknown[]) => {
  const value = values.find((candidate) => candidate != null);

  return isEmptyString(value) || value === true;
};

export function resolveIcon(
  {
    iconNode,
    'icon-node': iconNodeKebabCase,
    icon,
    absoluteStrokeWidth,
    'absolute-stroke-width': absoluteStrokeWidthKebabCase,
    nonScalingStroke,
    'non-scaling-stroke': nonScalingStrokeKebabCase,
    strokeWidth,
    'stroke-width': strokeWidthKebabCase,
    size,
    width = size,
    height = size,
    color,
    ...props
  }: LucideProps & Partial<IconProps>,
  context: ReturnType<typeof useLucideProps>,
) {
  // Only the legacy node form consumes `name`. For complete icons it is an SVG attribute.
  if (icon === undefined) {
    icon = {
      name: props.name && toKebabCase(props.name),
      node: iconNode ?? iconNodeKebabCase ?? [],
      size: 24,
    };
    delete props.name;
  }
  if (props['aria-hidden'] == null) delete props['aria-hidden'];
  const {
    size: contextSize,
    color: contextColor,
    strokeWidth: contextStrokeWidth = 2,
    absoluteStrokeWidth: contextAbsoluteStrokeWidth = false,
    nonScalingStroke: contextNonScalingStroke = false,
    class: contextClass = '',
  } = context;

  const isAbsoluteStrokeWidth = resolveBooleanProp(
    absoluteStrokeWidth,
    absoluteStrokeWidthKebabCase,
    contextAbsoluteStrokeWidth,
  );

  const isNonScalingStroke = resolveBooleanProp(
    nonScalingStroke,
    nonScalingStrokeKebabCase,
    contextNonScalingStroke,
  );

  delete props.class;

  const [, svgAttrs, children = []] = buildLucideIconNode(icon, {
    color: color ?? contextColor,
    width: width ?? size ?? contextSize,
    height: height ?? size ?? contextSize,
    strokeWidth: strokeWidth ?? strokeWidthKebabCase ?? contextStrokeWidth,
    absoluteStrokeWidth: isAbsoluteStrokeWidth,
    nonScalingStroke: isNonScalingStroke,
    className: contextClass,
    hasA11yProp: hasA11yProp(props),
    attributes: props,
  });

  return {
    svgAttrs,
    children,
    vectorEffect: isNonScalingStroke ? 'non-scaling-stroke' : undefined,
  };
}
