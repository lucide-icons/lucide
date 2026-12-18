import { createContext, omit, type Element } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface LucideContextValue {
  size?: number;
  color?: string;
  strokeWidth?: number;
  /**
   * @deprecated Use `nonScalingStroke` instead.
   */
  absoluteStrokeWidth?: boolean;
  nonScalingStroke?: boolean;
  class?: JSX.ClassValue;
}

export const LucideContext = createContext<LucideContextValue>({
  size: 24,
  color: 'currentColor',
  strokeWidth: 2,
  absoluteStrokeWidth: false,
  nonScalingStroke: false,
  class: '',
});

interface LucideProviderProps {
  children: Element;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /**
   * @deprecated Use `nonScalingStroke` instead.
   */
  absoluteStrokeWidth?: boolean;
  nonScalingStroke?: boolean;
  class?: JSX.ClassValue;
}

export function LucideProvider(props: LucideProviderProps) {
  return <LucideContext value={omit(props, 'children')}>{props.children}</LucideContext>;
}
