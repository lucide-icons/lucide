import type { SVGAttributes } from 'svelte/elements';
import type { Snippet, Component } from 'svelte';
import type {
  LucideIconData as SharedLucideIconData,
  LucideIconNode as SharedLucideIconNode,
} from './utils/types.js';

export type Attrs = Record<string, unknown> & SVGAttributes<SVGSVGElement>;
type IconNodeElements =
  'circle' | 'ellipse' | 'g' | 'line' | 'path' | 'polygon' | 'polyline' | 'rect';

export type LucideIconNode = SharedLucideIconNode<IconNodeElements, Attrs>;

export type LucideIconData = SharedLucideIconData<IconNodeElements, Attrs>;

/**
 * @deprecated Use LucideIconNode instead.
 */
export type IconNode = LucideIconNode[];

export type LucideProps = Attrs & {
  color?: string;
  size?: number | string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  /** Replaces the `lucide` class. The `lucide-<name>` classes are kept. */
  defaultClass?: string;
  children?: Snippet;
  title?: string;
};

export type IconProps = LucideProps &
  (
    | {
        icon: LucideIconData;
        iconNode?: never;
      }
    | {
        icon?: never;
        iconNode: LucideIconNode[];
      }
  );

export type LucideIcon = Component<LucideProps>;

export type IconEvents = {
  [evt: string]: CustomEvent<unknown>;
};

export type IconSlots = {
  // The default slot does not expose any slot props.
  default: Record<string, never>;
};
