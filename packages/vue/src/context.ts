import { provide, inject } from 'vue';

export const LUCIDE_CONTEXT = Symbol('lucide-icons');

interface LucideIconsContext {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  class?: string;
  /** Replaces the `lucide` class. The `lucide-<name>` classes are kept. */
  defaultClass?: string;
}

export function setLucideProps(props: LucideIconsContext) {
  return provide(LUCIDE_CONTEXT, props);
}

export function useLucideProps() {
  return inject<LucideIconsContext>(LUCIDE_CONTEXT, {});
}
