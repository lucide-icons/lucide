import { getContext, setContext } from 'svelte';

const LucideContext = Symbol('lucide-context');

export interface LucideGlobalContext {
  color?: string;
  size?: number | string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  class?: string;
  /** Replaces the `lucide` class. The `lucide-<name>` classes are kept. */
  defaultClass?: string;
}

export const setLucideProps = (globalProps: LucideGlobalContext) =>
  setContext(LucideContext, globalProps);

export const getLucideContext = () => getContext<LucideGlobalContext>(LucideContext);
