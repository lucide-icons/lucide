import type { LucideProps } from '../../src/types';

/** Icons that between them use every element type Lucide icons contain, and aliases. */
export const sampleIcons = [
  'house',
  'grid-3x3',
  'air-vent',
  'person-arms-spread',
  'badge-info',
  'binary',
  'database-arrow-down',
  'inbox',
  'navigation-vertical',
];

export interface PropCase {
  props: LucideProps & Record<string, unknown>;
  /** Wraps the icon in a `LucideProvider` with these defaults. */
  provider?: {
    size?: number;
    color?: string;
    strokeWidth?: number;
    absoluteStrokeWidth?: boolean;
    nonScalingStroke?: boolean;
    class?: string;
  };
}

export const propCases: Record<string, PropCase> = {
  default: { props: {} },
  size: { props: { size: 48 } },
  'width and height': { props: { width: 16, height: '2em' } },
  'color and stroke width': { props: { color: 'red', strokeWidth: 1.5 } },
  'absolute stroke width': { props: { size: 48, absoluteStrokeWidth: true } },
  'absolute stroke width with a CSS size': { props: { size: '1em', absoluteStrokeWidth: true } },
  'non-scaling stroke': { props: { nonScalingStroke: true } },
  class: { props: { class: 'my-icon  lucide extra' } },
  'aria-label': { props: { 'aria-label': 'Home' } },
  role: { props: { role: 'img' } },
  'null aria prop': { props: { 'aria-label': undefined } },
  'rest attributes override defaults': {
    props: {
      stroke: 'blue',
      fill: 'currentColor',
      'data-testid': 'icon',
      id: 'x',
      style: 'opacity:0.5',
    },
  },
  provider: {
    props: {},
    provider: { size: 32, color: 'green', strokeWidth: 3, class: 'from-provider' },
  },
  'provider non-scaling and absolute': {
    props: { size: 12 },
    provider: { absoluteStrokeWidth: true, nonScalingStroke: true },
  },
  'props override provider': {
    props: { size: 20, color: 'purple', class: 'own', strokeWidth: 1 },
    provider: { size: 32, color: 'green', strokeWidth: 3, class: 'from-provider' },
  },
};
