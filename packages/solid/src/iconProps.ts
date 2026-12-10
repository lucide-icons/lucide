import { omit } from 'solid-js';
import { hasA11yProp, mergeClasses, type LucideBuildParams } from '@lucide/shared';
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
  'absoluteStrokeWidth',
  'nonScalingStroke',
] as const;

type IconComponentProps = LucideProps & { icon?: unknown; iconNode?: unknown };

export const omitLocalProps = (props: IconComponentProps) => omit(props, ...LOCAL_PROP_KEYS);

/**
 * Resolves the component props and the `LucideProvider` defaults into the parameters
 * `buildLucideIconNode` takes. Shared by `Icon` and the generated icon components so both render
 * the same `<svg>` attributes.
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
  absoluteStrokeWidth: props.absoluteStrokeWidth ?? globalProps.absoluteStrokeWidth,
  nonScalingStroke: props.nonScalingStroke ?? globalProps.nonScalingStroke,
  className: mergeClasses('lucide-icon', globalProps.class, props.class),
  hasA11yProp: hasA11yProp(rest),
  attributes: rest,
});
