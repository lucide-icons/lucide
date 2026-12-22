'use client';

import { createElement, forwardRef, useEffect, useState, type JSX } from 'react';
import { LucideIcon, LucideProps } from './types';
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

  const { default: Icon }: DynamicIconModule = await dynamicIconImports[name]();

  return Icon;
}

/**
 * Dynamic Lucide icon component
 *
 * @component Icon
 * @param {object} props
 * @param {string} props.color - The color of the icon
 * @param {number} props.size - The size of the icon
 * @param {number} props.strokeWidth - The stroke width of the icon
 * @param {boolean} props.nonScalingStroke - Whether to use non scaling strokes
 * @param {string} props.className - The class name of the icon
 * @param {LucideIconNode[]} props.children - The children of the icon
 * @param {LucideIconNode[]} props.iconNode - The icon node of the icon
 *
 * @returns {ForwardRefExoticComponent} LucideIcon
 */
const DynamicIcon = forwardRef<SVGSVGElement, DynamicIconComponentProps>(
  ({ name, fallback: Fallback, ...props }, ref) => {
    const [Icon, setIcon] = useState<LucideIcon>();

    useEffect(() => {
      let ignore = false;

      loadIcon(name)
        .then((component) => {
          if (!ignore) {
            setIcon(() => component);
          }
        })
        .catch((error) => {
          console.error(error);
        });

      return () => {
        ignore = true;
      };
    }, [name]);

    if (Icon == null) {
      if (Fallback == null) {
        return null;
      }

      return createElement(Fallback);
    }

    return createElement(Icon, { ref, ...props });
  },
);

export default DynamicIcon;
