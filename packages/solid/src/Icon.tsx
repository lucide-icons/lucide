import { createMemo, For, useContext } from 'solid-js';
import { Dynamic } from '@solidjs/web';
import { buildLucideIconNode } from '@lucide/shared';
import { LucideIconData, LucideIconNode, LucideProps } from './types';
import { LucideContext } from './context';
import { getIconBuildParams, omitLocalProps } from './iconProps';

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
 * children into a template instead (see `useLucideIcon`); use this for custom icon nodes such
 * as `@lucide/lab` icons.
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

  return <svg {...builtIcon()[1]}>{[paths, props.children]}</svg>;
};

export default Icon;
