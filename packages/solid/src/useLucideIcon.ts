import { createMemo, useContext } from 'solid-js';
import { buildLucideIconNode } from '@lucide/shared';
import type { LucideIconData, LucideIconNode, LucideProps } from './types';
import { LucideContext } from './context';
import { getIconBuildParams, omitLocalProps } from './iconProps';

/** An icon's name, size and aliases. Its children are compiled into the icon's template. */
export type LucideIconMetadata = Omit<LucideIconData, 'node'>;

const noChildren: LucideIconNode[] = [];

/**
 * Reactive `<svg>` attributes and child `vector-effect` for a generated icon component.
 *
 * Each generated icon writes its children as static JSX, so Solid's compiler puts them in the
 * icon's template and hydration claims them with the `<svg>` instead of creating them one by one.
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

  // `buildLucideIconNode` puts `vector-effect` before each child's own attributes, so the
  // templates list it first too. `undefined` leaves the attribute out.
  const vectorEffect = () =>
    (props.nonScalingStroke ?? globalProps.nonScalingStroke) ? 'non-scaling-stroke' : undefined;

  return { attributes, vectorEffect };
}
