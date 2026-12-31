import { hasA11yProp, mergeClasses } from '@lucide/shared';
import defaultAttributes from './defaultAttributes';
import { getLucideProps } from './lucideProps';
import type { LucideProps, SVGAttributes } from './types';

/**
 * Resolves the props of an icon and the `setLucideProps` defaults into the attributes of the
 * `<svg>` element and the values its content needs. Shared by `Icon` and the generated icons.
 *
 * This is not a hook: it reads no React state or context, so icons also render in Server
 * Components.
 *
 * @param props The props passed to the icon, without `ref`.
 * @param iconClassName The class names of the icon itself, such as `lucide lucide-camera`. It
 * always starts with `lucide`, which `defaultClass` replaces.
 * @param viewBox The view box of the icon.
 */
export default function getIconProps(
  {
    color,
    size,
    width,
    height,
    strokeWidth,
    nonScalingStroke,
    className,
    defaultClass,
    renderShape,
    children,
    ...rest
  }: LucideProps,
  iconClassName: string,
  viewBox: string = defaultAttributes.viewBox,
) {
  const defaults = getLucideProps();
  const defaultSize = defaults.size ?? defaultAttributes.width;
  const baseClass = defaultClass ?? defaults.defaultClass;
  const ownClassName =
    baseClass == null
      ? iconClassName
      : mergeClasses(baseClass, iconClassName.slice('lucide'.length)) || undefined;

  const attributes: SVGAttributes = {
    ...defaultAttributes,
    width: width ?? size ?? defaultSize,
    height: height ?? size ?? defaultSize,
    viewBox,
    stroke: (color ?? defaults.color) || defaultAttributes.stroke,
    strokeWidth: strokeWidth ?? defaults.strokeWidth ?? defaultAttributes.strokeWidth,
    className:
      className || defaults.className
        ? mergeClasses(ownClassName, defaults.className, className)
        : ownClassName,
    ...(!hasA11yProp(rest) && { 'aria-hidden': 'true' }),
    ...rest,
  };

  return {
    attributes,
    vectorEffect:
      (nonScalingStroke ?? defaults.nonScalingStroke) ? ('non-scaling-stroke' as const) : undefined,
    renderShape,
    children,
  };
}
