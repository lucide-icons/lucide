import { type FunctionComponent, type SVGAttributes } from 'preact';
import type {
  LucideIconData as SharedLucideIconData,
  LucideIconNode as SharedLucideIconNode,
} from '@lucide/shared/types';

export type LucideIconNode = SharedLucideIconNode;

export type LucideIconData = SharedLucideIconData;

/**
 * @deprecated Use LucideIconNode instead.
 */
export type IconNode = LucideIconNode[];

export interface LucideProps extends Partial<Omit<SVGAttributes, 'ref' | 'size'>> {
  color?: string;
  size?: string | number;
  width?: string | number;
  height?: string | number;
  strokeWidth?: string | number;
  nonScalingStroke?: boolean;
  /** Replaces the `lucide` class. The `lucide-<name>` classes are kept. */
  defaultClass?: string;
}

export type LucideIcon = FunctionComponent<LucideProps>;
