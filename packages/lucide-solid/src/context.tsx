import { createContext, splitProps, type JSXElement } from 'solid-js';

export const LucideContext = createContext<{
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  class?: string;
  defaultClass?: string;
}>({
  size: 24,
  color: 'currentColor',
  strokeWidth: 2,
  nonScalingStroke: false,
  class: '',
});

interface LucideProviderProps {
  children: JSXElement;
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  class?: string;
  defaultClass?: string;
}

export function LucideProvider(props: LucideProviderProps) {
  const [value, rest] = splitProps(props, [
    'size',
    'color',
    'strokeWidth',
    'nonScalingStroke',
    'class',
    'defaultClass',
  ]);

  return <LucideContext.Provider value={value}>{rest.children}</LucideContext.Provider>;
}
