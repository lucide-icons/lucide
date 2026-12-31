import { createContext, h, type ComponentChildren } from 'preact';
import { useContext, useMemo } from 'preact/hooks';

const LucideContext = createContext<{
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
  children: ComponentChildren;
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  class?: string;
  defaultClass?: string;
}

export function LucideProvider({
  children,
  size,
  color,
  strokeWidth,
  nonScalingStroke,
  class: className,
  defaultClass,
}: LucideProviderProps) {
  const value = useMemo(
    () => ({
      size,
      color,
      strokeWidth,
      nonScalingStroke,
      class: className,
      defaultClass,
    }),
    [size, color, strokeWidth, nonScalingStroke, className, defaultClass],
  );

  return h(LucideContext.Provider, { value }, children);
}

export const useLucideContext = () => useContext(LucideContext);
