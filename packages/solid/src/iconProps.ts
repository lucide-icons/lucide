import { omit } from 'solid-js';
import { hasA11yProp, type LucideBuildParams } from '@lucide/shared';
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
  'defaultClass',
  'icon',
  'iconNode',
  'nonScalingStroke',
] as const;

type IconComponentProps = LucideProps & { icon?: unknown; iconNode?: unknown };

export const omitLocalProps = (props: IconComponentProps) => omit(props, ...LOCAL_PROP_KEYS);

/**
 * Resolves the component props and the `LucideProvider` defaults into the parameters
 * `buildLucideIconNode` takes. Shared by `Icon` and the generated icon components so both render
 * the same `<svg>` attributes. The `class` values are left out: callers pass them to Solid in an
 * array after the icon's own class names, and Solid merges them.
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
  defaultClass: props.defaultClass ?? globalProps.defaultClass,
  hasA11yProp: hasA11yProp(rest),
  attributes: rest,
});
