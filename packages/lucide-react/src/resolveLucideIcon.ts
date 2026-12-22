import {
  buildLucideIconForReact,
  hasA11yProp,
  mergeClasses,
  type LucideBuildParams,
} from '@lucide/shared';
import type { LucideIconData, LucideProps, SVGAttributes } from './types';
import { getLucideProps } from './lucideProps';

/** An icon's name, size and aliases. Its elements are written into the icon component. */
export type LucideIconMetadata = Omit<LucideIconData, 'node'>;

/**
 * Resolves the component props and the `setLucideProps` defaults into the parameters
 * `buildLucideIconForReact` takes. Shared by `Icon` and the generated icon components, so both
 * render the same `<svg>` attributes.
 */
export const getIconBuildParams = ({
  color,
  size,
  width,
  height,
  strokeWidth,
  nonScalingStroke,
  className = '',
  children: _children,
  ...rest
}: LucideProps): LucideBuildParams => {
  const globalProps = getLucideProps();
  const globalSize = globalProps.size ?? 24;

  return {
    color: color ?? globalProps.color ?? 'currentColor',
    width: width ?? size ?? globalSize,
    height: height ?? size ?? globalSize,
    strokeWidth: strokeWidth ?? globalProps.strokeWidth ?? 2,
    nonScalingStroke: nonScalingStroke ?? globalProps.nonScalingStroke ?? false,
    className: mergeClasses(globalProps.className ?? '', className),
    hasA11yProp: hasA11yProp(rest),
    attributes: rest,
  };
};

/**
 * The `<svg>` attributes and the children's `vectorEffect` for a generated icon component.
 *
 * Each generated icon writes its elements as static JSX, instead of passing an icon node to
 * `Icon` to map to elements on every render. The `<svg>` attributes come from the same builder
 * `Icon` uses, so they have the same values in the same order.
 *
 * This is not a hook: it reads no React state or context, so icons also render in Server
 * Components.
 */
export default function resolveLucideIcon(props: LucideProps, icon: LucideIconMetadata) {
  const params = getIconBuildParams(props);
  const [, attributes] = buildLucideIconForReact({ ...icon, node: [] } as LucideIconData, params);

  return {
    attributes: attributes as SVGAttributes,
    // `undefined` leaves the attribute out.
    vectorEffect: params.nonScalingStroke ? ('non-scaling-stroke' as const) : undefined,
  };
}
