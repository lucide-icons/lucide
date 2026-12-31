import { createContext, useContext, type Child } from 'hono/jsx';

const LucideContext = createContext<{
  size?: number;
  color?: string;
  strokeWidth?: number;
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
  children: Child;
  size?: number;
  color?: string;
  strokeWidth?: number;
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
  const value = {
    size,
    color,
    strokeWidth,
    nonScalingStroke,
    class: className,
    defaultClass,
  };

  return <LucideContext.Provider value={value}>{children}</LucideContext.Provider>;
}

export const useLucideContext = () => useContext(LucideContext);
