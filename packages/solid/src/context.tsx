import { createContext, omit, type Element } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface LucideContextValue {
  size?: number;
  color?: string;
  strokeWidth?: number;
  nonScalingStroke?: boolean;
  class?: JSX.ClassValue;
  defaultClass?: string;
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
  class?: JSX.ClassValue;
  defaultClass?: string;
}

export function LucideProvider(props: LucideProviderProps) {
  return <LucideContext value={omit(props, 'children')}>{props.children}</LucideContext>;
}
