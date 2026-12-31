<script lang="ts">
  import buildLucideIconNode from './utils/buildLucideIconNode.js';
  import type {IconProps} from './types.js';
  import {hasA11yProp} from './utils/hasA11yProp.js';
  import {getLucideContext} from './context.js';

  const globalProps = getLucideContext() ?? {};

  const {
    color = globalProps.color ?? 'currentColor',
    size = globalProps.size ?? 24,
    width = size,
    height = size,
    strokeWidth = globalProps.strokeWidth ?? 2,
    nonScalingStroke = globalProps.nonScalingStroke ?? false,
    defaultClass = globalProps.defaultClass,
    iconNode = [],
    icon = {
      node: iconNode,
      aliases: [],
      size: 24,
    },
    class: propsClass,
    children,
    ...props
  }: IconProps = $props();

  const hasAccessibleProp = $derived(hasA11yProp(props as Record<string, any>));

  const [, svgAttributes, builtIconNode = []] = $derived(
    buildLucideIconNode(
      icon,
      {
        color,
        width,
        height,
        strokeWidth,
        nonScalingStroke,
        className: globalProps.class,
        defaultClass,
        hasA11yProp: hasAccessibleProp,
        attributes: props,
      },
    ),
  );

  const iconAttributes = $derived({
    ...svgAttributes,
    class: [svgAttributes.class, propsClass],
  });
</script>

<svg {...iconAttributes}>
  {#each builtIconNode as [tag, attrs]}
    <svelte:element
      this={tag as string}
      {...attrs}
    />
  {/each}
  {@render children?.()}
</svg>
