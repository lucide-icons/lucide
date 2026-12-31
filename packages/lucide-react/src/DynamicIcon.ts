'use client';

import { createElement, forwardRef, useEffect, useState, type JSX } from 'react';
import type { LucideIcon, LucideProps } from './types';
import dynamicIconImports from './dynamicIconImports';

export type DynamicIconModule = {
  default: LucideIcon;
};

export type IconName = keyof typeof dynamicIconImports;

export const iconNames = Object.keys(dynamicIconImports) as Array<IconName>;

interface DynamicIconComponentProps extends LucideProps {
  name: IconName;
  fallback?: () => JSX.Element | null;
}

async function loadIcon(name: IconName) {
  if (!(name in dynamicIconImports)) {
    throw new Error('[lucide-react]: Name in Lucide DynamicIcon not found');
  }

  const { default: LoadedIcon } = (await dynamicIconImports[name]()) as DynamicIconModule;

  return LoadedIcon;
}

/**
 * Dynamic Lucide icon component
 *
 * @component DynamicIcon
 * @param {object} props
 * @param {string} props.name - The name of the icon to load
 * @param {Function} props.fallback - Component to render until the icon is loaded
 * @param {string} props.color - The color of the icon
 * @param {number} props.size - The size of the icon
 * @param {number} props.strokeWidth - The stroke width of the icon
 * @param {boolean} props.nonScalingStroke - Whether to use non scaling strokes
 * @param {string} props.className - The class name of the icon
 * @param {string} props.defaultClass - Replaces the `lucide` class of the icon
 * @param {LucideShapeRenderer} props.renderShape - Animates, replaces, wraps or hides a shape
 * @param {ReactNode} props.children - Extra content, rendered after the shapes of the icon
 *
 * @returns {ForwardRefExoticComponent} LucideIcon
 */
const DynamicIcon = forwardRef<SVGSVGElement, DynamicIconComponentProps>(
  ({ name, fallback: Fallback, ...props }, ref) => {
    const [LoadedIcon, setLoadedIcon] = useState<LucideIcon>();

    useEffect(() => {
      let ignore = false;

      loadIcon(name)
        .then((icon) => {
          if (!ignore) {
            // As an updater, because React calls a function that is passed as the state.
            setLoadedIcon(() => icon);
          }
        })
        .catch((error) => {
          console.error(error);
        });

      return () => {
        ignore = true;
      };
    }, [name]);

    if (LoadedIcon == null) {
      if (Fallback == null) {
        return null;
      }

      return createElement(Fallback);
    }

    return createElement(LoadedIcon, { ref, ...props });
  },
);

export default DynamicIcon;
