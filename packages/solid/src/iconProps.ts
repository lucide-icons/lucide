import { omit } from 'solid-js';
import { hasA11yProp, mergeClasses, type LucideBuildParams } from '@lucide/shared';
import type { JSX } from '@solidjs/web';
import type { LucideProps } from './types';
import type { LucideContextValue } from './context';

/** Props the icon components consume; every other prop is passed to the `<svg>` element. */
export const LOCAL_PROP_KEYS = [
  'color',
  'size',
  'width',
  'height',
  'strokeWidth',
  'children',
  'class',
  'icon',
  'iconNode',
  'nonScalingStroke',
] as const;

type IconComponentProps = LucideProps & { icon?: unknown; iconNode?: unknown };

export const omitLocalProps = (props: IconComponentProps) => omit(props, ...LOCAL_PROP_KEYS);

/**
 * Adds the `LucideProvider` and component `class` values to an icon's own class names.
 *
 * Plain strings are merged into one deduplicated string. Any other Solid class value (an object
 * of toggles, an array, a conditional) is handed to Solid as it is, in an array after the icon's
 * class names, so Solid applies it by its own rules.
 */
export const getIconClass = (
  iconClass: string,
  props: LucideProps,
  globalProps: LucideContextValue,
): JSX.ClassValue => {
  const globalClass = globalProps.class;
  const ownClass = props.class;
  const isPlain = (value: JSX.ClassValue): value is string | null | undefined =>
    value == null || typeof value === 'string';

  return isPlain(globalClass) && isPlain(ownClass)
    ? mergeClasses(iconClass, globalClass, ownClass)
    : [iconClass, globalClass, ownClass];
};

/**
 * Resolves the component props and the `LucideProvider` defaults into the parameters
 * `buildLucideIconNode` takes. Shared by `Icon` and the generated icon components so both render
 * the same `<svg>` attributes. The `class` values of the props are added by `getIconClass`.
 */
export const getIconBuildParams = (
  props: LucideProps,
  globalProps: LucideContextValue,
  rest: Record<string, unknown>,
): LucideBuildParams => ({
  color: props.color ?? globalProps.color,
  width: props.width ?? props.size ?? globalProps.size,
  height: props.height ?? props.size ?? globalProps.size,
  strokeWidth: props.strokeWidth ?? globalProps.strokeWidth,
  nonScalingStroke: props.nonScalingStroke ?? globalProps.nonScalingStroke,
  className: 'lucide-icon',
  hasA11yProp: hasA11yProp(rest),
  attributes: rest,
});
