import { createMemo, For, useContext } from 'solid-js';
import { Dynamic } from '@solidjs/web';
import { buildLucideIconNode } from '@lucide/shared';
import { LucideIconData, LucideIconNode, LucideProps } from './types';
import { LucideContext } from './context';
import { getIconBuildParams, getIconClass, omitLocalProps } from './iconProps';

type IconProps =
  | {
      icon: LucideIconData;
      iconNode?: never;
    }
  | {
      icon?: never;
      iconNode?: LucideIconNode[];
    };

/**
 * Renders an icon from an icon node at run time. The generated icon components compile their
 * elements instead (see `useLucideIcon`); use this for custom icon nodes such as `@lucide/lab`
 * icons.
 */
const Icon = (props: LucideProps & IconProps) => {
  const globalProps = useContext(LucideContext);

  const icon = createMemo<LucideIconData>(
    () =>
      props.icon ?? {
        node: props.iconNode ?? ([] as LucideIconNode[]),
        size: 24,
        aliases: [],
      },
  );

  const builtIcon = createMemo(() =>
    buildLucideIconNode(icon(), getIconBuildParams(props, globalProps, omitLocalProps(props))),
  );

  // The builder writes the icon's own class names; the `class` props are added here so object
  // and array values reach Solid as they are. A `class` key keeps its place in the attributes.
  const attributes = createMemo(() => {
    const built = builtIcon()[1];

    return { ...built, class: getIconClass(String(built.class ?? ''), props, globalProps) };
  });

  const paths = (
    <For each={builtIcon()[2] ?? []}>
      {([elementName, attrs]) => {
        return (
          <Dynamic
            component={elementName}
            {...attrs}
          />
        );
      }}
    </For>
  );

  return <svg {...attributes()}>{[paths, props.children]}</svg>;
};

export default Icon;
