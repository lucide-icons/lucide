import { buildLucideIconNode, hasA11yProp, mergeClasses } from '@lucide/shared';
import type { LucideIconData, LucideIconNode, LucideProps } from './types';
import { useLucideContext } from './context';
import { mergeClassNames } from './utils';

type IconComponentProps = LucideProps &
  (
    | {
        icon: LucideIconData;
        iconNode?: never;
      }
    | {
        iconNode: LucideIconNode[];
        icon?: never;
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
 * @param {string} props.class - The class name of the icon
 * @param {string} props.defaultClass - Replaces the `lucide` class of the icon
 * @param {LucideIconNode[]} props.children - The children of the icon
 * @param {LucideIconNode[]} props.iconNode - The icon node of the icon
 *
 * @returns {JSX.Element} LucideIcon
 */
const Icon = ({
  color,
  size,
  width,
  height,
  strokeWidth,
  nonScalingStroke,
  defaultClass,
  children,
  iconNode = [],
  icon = {
    node: iconNode,
    aliases: [],
    size: 24,
  },
  class: classes = '',
  ...rest
}: IconComponentProps) => {
  const {
    size: contextSize = 24,
    strokeWidth: contextStrokeWidth = 2,
    nonScalingStroke: contextNonScalingStroke = false,
    color: contextColor = 'currentColor',
    class: contextClass = '',
    defaultClass: contextDefaultClass,
  } = useLucideContext() ?? {};

  const [name, svgAttributes, builtIconNode = []] = buildLucideIconNode(icon, {
    color: color ?? contextColor,
    width: width ?? size ?? contextSize,
    height: height ?? size ?? contextSize,
    strokeWidth: strokeWidth ?? contextStrokeWidth,
    nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
    defaultClass: defaultClass ?? contextDefaultClass,
    className: mergeClasses(contextClass, typeof classes === 'string' ? classes : ''),
    hasA11yProp: hasA11yProp(rest),
    attributes: rest,
  });

  if (classes instanceof Promise) {
    svgAttributes.class = mergeClassNames(svgAttributes.class, classes);
  }

  const Svg = name as 'svg';

  return (
    <Svg {...svgAttributes}>
      {builtIconNode.map(([Tag, { key, ...attrs }]) => (
        <Tag
          key={key}
          {...attrs}
        />
      ))}
      {children}
    </Svg>
  );
};

export default Icon;
