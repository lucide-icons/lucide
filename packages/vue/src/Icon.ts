import { type FunctionalComponent, h } from 'vue';
import type { LucideProps } from './types';
import { useLucideProps } from './context';
import { resolveIcon, type IconProps } from './resolveIcon';

const Icon: FunctionalComponent<LucideProps & IconProps> = (props, { slots }) => {
  const { svgAttrs, children } = resolveIcon(props, useLucideProps());
  const defaultSlot = slots.default?.();

  return h('svg', svgAttrs, [
    ...children.map(([tag, attrs]) => h(tag, attrs)),
    ...(defaultSlot ?? []),
  ]);
};

export default Icon;
