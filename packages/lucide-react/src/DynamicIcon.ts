'use client';

import { createElement, forwardRef, useEffect, useRef, useState, type JSX } from 'react';
import { LucideIcon, LucideIconData, LucideProps } from './types';
import dynamicIconImports from './dynamicIconImports';
import Icon from './Icon';

export type DynamicIconModule = {
  default: LucideIcon;
  __iconData?: LucideIconData;
};

export type IconName = keyof typeof dynamicIconImports;

export const iconNames = Object.keys(dynamicIconImports) as Array<IconName>;

interface DynamicIconComponentProps extends LucideProps {
  name: IconName;
  fallback?: () => JSX.Element | null;
  onLoadError?: (error: unknown) => void;
}

async function getIconData(name: IconName) {
  if (!(name in dynamicIconImports)) {
    throw new Error('[lucide-react]: Name in Lucide DynamicIcon not found');
  }

  // TODO: Replace this with a generic iconNode package.
  const icon = (await dynamicIconImports[name]()) as DynamicIconModule;

  if (icon.__iconData != null) {
    return icon.__iconData;
  }

  throw new Error('[lucide-react]: Failed to resolve icon data for DynamicIcon');
}

/**
 * Dynamic Lucide icon component
 *
 * @component Icon
 * @param {object} props
 * @param {string} props.color - The color of the icon
 * @param {number} props.size - The size of the icon
 * @param {number} props.strokeWidth - The stroke width of the icon
 * @param {boolean} props.absoluteStrokeWidth - Whether to use absolute stroke width
 * @param {boolean} props.nonScalingStroke - Whether to use non scaling strokes
 * @param {string} props.className - The class name of the icon
 * @param {LucideIconNode[]} props.children - The children of the icon
 * @param {LucideIconNode[]} props.iconNode - The icon node of the icon
 *
 * @returns {ForwardRefExoticComponent} LucideIcon
 */
const DynamicIcon = forwardRef<SVGSVGElement, DynamicIconComponentProps>(
  ({ name, fallback: Fallback, onLoadError, ...props }, ref) => {
    const [iconData, setIconData] = useState<LucideIconData>();
    const onLoadErrorRef = useRef(onLoadError);

    useEffect(() => {
      onLoadErrorRef.current = onLoadError;
    }, [onLoadError]);

    useEffect(() => {
      let ignore = false;

      getIconData(name)
        .then((data) => {
          if (!ignore) {
            setIconData(data);
          }
        })
        .catch((error) => {
          if (!ignore) {
            setIconData(undefined);

            if (onLoadErrorRef.current != null) {
              onLoadErrorRef.current(error);
            } else {
              console.error(error);
            }
          }
        });

      return () => {
        ignore = true;
      };
    }, [name]);

    if (iconData == null) {
      if (Fallback == null) {
        return null;
      }

      return createElement(Fallback);
    }

    return createElement(Icon, {
      ref,
      ...props,
      icon: iconData,
    });
  },
);

export default DynamicIcon;
