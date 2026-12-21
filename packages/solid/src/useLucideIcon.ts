import { createMemo, useContext } from 'solid-js';
import { defaultAttributes, getIconClassNames, mergeClasses } from '@lucide/shared';
import type { LucideIconData, LucideProps } from './types';
import { LucideContext } from './context';
import { getIconBuildParams, getIconClass, omitLocalProps } from './iconProps';

/** An icon's name, size and aliases. Its elements are compiled into the icon component. */
export type LucideIconMetadata = Omit<LucideIconData, 'node'>;

/**
 * Reactive `<svg>` attributes and child `vector-effect` for a generated icon component.
 *
 * Each generated icon writes its elements as static JSX, so Solid's compiler gives each one a
 * template instead of building it at run time with `For` and `Dynamic`, as `Icon` does.
 * The `<svg>` attributes are built here from the same resolved props `Icon` uses, with the same
 * values and in the same order as `Icon`'s output.
 */
export default function useLucideIcon(props: LucideProps, icon: LucideIconMetadata) {
  const globalProps = useContext(LucideContext);

  // These depend on the icon only, so they are computed once per component instance.
  const iconClass = mergeClasses(...getIconClassNames(icon), 'lucide-icon');
  const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes.width;
  const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes.height;
  const viewBox = `0 0 ${viewBoxWidth} ${viewBoxHeight}`;

  const attributes = createMemo(() => {
    const params = getIconBuildParams(props, globalProps, omitLocalProps(props));

    return {
      ...defaultAttributes,
      ...(params.color && { stroke: params.color }),
      ...(params.width != null && { width: params.width }),
      ...(params.height != null && { height: params.height }),
      'stroke-width': params.strokeWidth ?? defaultAttributes['stroke-width'],
      class: getIconClass(iconClass, props, globalProps),
      viewBox,
      ...(!params.hasA11yProp && { 'aria-hidden': 'true' as const }),
      ...params.attributes,
    };
  });

  // `Icon` puts `vector-effect` before each element's own attributes, so the generated elements
  // list it first too. `undefined` leaves the attribute out.
  const vectorEffect = () =>
    (props.nonScalingStroke ?? globalProps.nonScalingStroke) ? 'non-scaling-stroke' : undefined;

  return { attributes, vectorEffect };
}
