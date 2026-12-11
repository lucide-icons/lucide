import { createMemo, useContext } from 'solid-js';
import { buildLucideIconNode } from '@lucide/shared';
import type { LucideIconData, LucideIconNode, LucideProps } from './types';
import { LucideContext } from './context';
import { getIconBuildParams, omitLocalProps } from './iconProps';

/** An icon's name, size and aliases. Its elements are compiled into the icon component. */
export type LucideIconMetadata = Omit<LucideIconData, 'node'>;

const noChildren: LucideIconNode[] = [];

/**
 * Reactive `<svg>` attributes and child `vector-effect` for a generated icon component.
 *
 * Each generated icon writes its elements as static JSX, so Solid's compiler gives each one a
 * template instead of building it at run time with `For` and `Dynamic`, as `Icon` does.
 * The `<svg>` attributes still come from `buildLucideIconNode`, with the same parameters `Icon`
 * passes, so attribute values and order match `Icon`'s output.
 */
export default function useLucideIcon(props: LucideProps, icon: LucideIconMetadata) {
  const globalProps = useContext(LucideContext);

  const attributes = createMemo(
    () =>
      buildLucideIconNode(
        { ...icon, node: noChildren } as LucideIconData,
        getIconBuildParams(props, globalProps, omitLocalProps(props)),
      )[1],
  );

  // `buildLucideIconNode` puts `vector-effect` before each element's own attributes, so the
  // generated elements list it first too. `undefined` leaves the attribute out.
  const vectorEffect = () =>
    (props.nonScalingStroke ?? globalProps.nonScalingStroke) ? 'non-scaling-stroke' : undefined;

  return { attributes, vectorEffect };
}
