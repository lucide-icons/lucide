import { createContext, createElement, type ReactNode, useContext, useMemo } from 'react';

const LucideContext = createContext<{
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  className?: string;
  defaultClass?: string;
}>({
  size: 24,
  color: 'currentColor',
  strokeWidth: 2,
  nonScalingStroke: false,
  className: '',
});

interface LucideProviderProps {
  children: ReactNode;
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  className?: string;
  defaultClass?: string;
}

export function LucideProvider({
  children,
  size,
  color,
  strokeWidth,
  nonScalingStroke,
  className,
  defaultClass,
}: LucideProviderProps) {
  const value = useMemo(
    () => ({
      size,
      color,
      strokeWidth,
      nonScalingStroke,
      className,
      defaultClass,
    }),
    [size, color, strokeWidth, nonScalingStroke, className, defaultClass],
  );

  return createElement(LucideContext.Provider, { value }, children);
}

export const useLucideContext = () => useContext(LucideContext);
