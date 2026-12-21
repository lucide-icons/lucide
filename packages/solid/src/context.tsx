import { createContext, omit, type Element } from 'solid-js';

export interface LucideContextValue {
  size?: number;
  color?: string;
  strokeWidth?: number;
  nonScalingStroke?: boolean;
  class?: string;
}

export const LucideContext = createContext<LucideContextValue>({
  size: 24,
  color: 'currentColor',
  strokeWidth: 2,
  nonScalingStroke: false,
  class: '',
});

interface LucideProviderProps {
  children: Element;
  size?: number;
  color?: string;
  strokeWidth?: number;
  nonScalingStroke?: boolean;
  class?: string;
}

export function LucideProvider(props: LucideProviderProps) {
  return <LucideContext value={omit(props, 'children')}>{props.children}</LucideContext>;
}
