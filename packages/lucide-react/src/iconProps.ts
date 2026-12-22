import { defaultReactAttributes, hasA11yProp, mergeClasses } from '@lucide/shared';
import { getLucideConfig } from './config';
import type { LucideConfig, LucideProps, SVGAttributes } from './types';

/**
 * Resolves the props of an icon into the attributes of its SVG element and its rendering options.
 *
 * @param props The props passed to the icon.
 * @param classes The default classes of the icon.
 * @param viewBox The view box of the icon.
 * @param config The defaults for props that are not set.
 */
export function getIconProps(
  {
    color,
    size,
    width,
    height,
    strokeWidth,
    nonScalingStroke,
    className,
    renderShape,
    children,
    ...rest
  }: Omit<LucideProps, 'ref'>,
  classes: string,
  viewBox: string = defaultReactAttributes.viewBox,
  config: LucideConfig = getLucideConfig(),
) {
  const attributes: SVGAttributes = {
    ...defaultReactAttributes,
    width: width ?? size ?? config.size ?? defaultReactAttributes.width,
    height: height ?? size ?? config.size ?? defaultReactAttributes.height,
    viewBox,
    stroke: (color ?? config.color) || defaultReactAttributes.stroke,
    strokeWidth: strokeWidth ?? config.strokeWidth ?? defaultReactAttributes.strokeWidth,
    className:
      className || config.className ? mergeClasses(classes, config.className, className) : classes,
  };

  if (!hasA11yProp(rest)) {
    attributes['aria-hidden'] = 'true';
  }

  return {
    attributes: Object.assign(attributes, rest),
    vectorEffect:
      (nonScalingStroke ?? config.nonScalingStroke) ? ('non-scaling-stroke' as const) : undefined,
    renderShape,
    children,
  };
}
