import { omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { hasA11yProp, mergeClasses, type LucideBuildParams } from '@lucide/shared';
import type { LucideProps } from './types';
import type { LucideContextValue } from './context';

const flattenClassList = (list: JSX.ClassValue[], result: Record<PropertyKey, unknown>) => {
  for (const item of list) {
    if (Array.isArray(item)) {
      flattenClassList(item, result);
    } else if (typeof item === 'object' && item != null) {
      Object.assign(result, item);
    } else if (typeof item !== 'boolean' && (item || item === 0)) {
      result[item as PropertyKey] = true;
    }
  }
};

const toClassName = (value: JSX.ClassValue): string | undefined => {
  if (typeof value === 'number') {
    value = String(value);
  }

  if (value == null || typeof value === 'boolean') {
    return undefined;
  }

  if (typeof value === 'string') {
    return value;
  }

  const tokens: Record<PropertyKey, unknown> = {};

  if (Array.isArray(value)) {
    flattenClassList(value, tokens);
  } else {
    Object.assign(tokens, value);
  }

  const names: string[] = [];

  for (const key of Object.keys(tokens)) {
    if (!tokens[key] || !key || key === 'undefined') {
      continue;
    }

    for (const name of key.trim().split(/\s+/)) {
      if (name) {
        names.push(name);
      }
    }
  }

  return names.join(' ') || undefined;
};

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
  className: mergeClasses('lucide-icon', toClassName(globalProps.class), toClassName(props.class)),
  hasA11yProp: hasA11yProp(rest),
  attributes: rest,
});
