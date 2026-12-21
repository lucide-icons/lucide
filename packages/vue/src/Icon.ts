import { type FunctionalComponent, h } from 'vue';
import { buildLucideIconNode, hasA11yProp, isEmptyString, toKebabCase } from '@lucide/shared';
import { LucideIconNode, LucideIconData, LucideProps } from './types';
import { useLucideProps } from './context';

type IconProps =
  | {
      icon: LucideIconData;
      iconNode?: never;
      'icon-node'?: never;
    }
  | {
      icon?: never;
      iconNode: LucideIconNode[];
      'icon-node'?: never;
      name: string;
    }
  | {
      icon?: never;
      iconNode?: never;
      'icon-node': LucideIconNode[];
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

const Icon: FunctionalComponent<LucideProps & IconProps> = (
  {
    name,
    iconNode,
    'icon-node': iconNodeKebabCase,
    icon = {
      name: name && toKebabCase(name),
      node: iconNode ?? iconNodeKebabCase ?? [],
      size: 24,
      aliases: [],
    },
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
  },
  { slots },
) => {
  const {
    size: contextSize,
    color: contextColor,
    strokeWidth: contextStrokeWidth = 2,
    absoluteStrokeWidth: contextAbsoluteStrokeWidth = false,
    nonScalingStroke: contextNonScalingStroke = false,
    class: contextClass = '',
  } = useLucideProps();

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

  const defaultSlot = slots.default?.();

  const [, svgAttributes, builtIconNode = []] = buildLucideIconNode(icon, {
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

  return h('svg', svgAttributes, [
    ...builtIconNode.map(([tag, attrs]) => h(tag, attrs)),
    ...(defaultSlot ?? []),
  ]);
};

export default Icon;
