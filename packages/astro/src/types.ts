// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore `astro` is an optional peer. Without it this import is `any`.
import type { HTMLAttributes } from 'astro/types';
import type {
  LucideIconData as SharedLucideIconData,
  LucideIconNode as SharedLucideIconNode,
} from './utils/types';

/** For Vite apps without `astro`: `@astrojs/runtime` does not ship Astro's JSX attribute map. */
interface FallbackSVGAttributes {
  [key: string]: unknown;
  xmlns?: string;
  width?: number | string;
  height?: number | string;
  viewBox?: string;
  fill?: string;
  stroke?: string;
  'stroke-width'?: number | string;
  'stroke-linecap'?: string;
  'stroke-linejoin'?: string;
  class?: string;
  role?: string;
  style?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

// `keyof any` includes `string`. Astro's own attribute map has known keys only.
export type SVGAttributes = string extends keyof HTMLAttributes<'svg'>
  ? FallbackSVGAttributes
  : HTMLAttributes<'svg'>;

// Type that the Astro language server needs to infer component props in Astro files
export type AstroComponent = (_props: LucideProps) => unknown;

export type LucideProps = SVGAttributes & {
  color?: string;
  size?: number | string;
  'stroke-width'?: number | string;
  /**
   * @deprecated Use `nonScalingStroke` instead.
   */
  absoluteStrokeWidth?: boolean;
  nonScalingStroke?: boolean;
  class?: string;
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

export type LucideIconNode = SharedLucideIconNode<SVGElements, SVGAttributes>;

export type LucideIconData = SharedLucideIconData<SVGElements, SVGAttributes>;

/**
 * @deprecated Use LucideIconNode instead.
 */
export type IconNode = LucideIconNode[];

// All possible svg elements according to the Astro definitions
type SVGElements =
  | 'svg'
  | 'animate'
  | 'circle'
  | 'clipPath'
  | 'defs'
  | 'desc'
  | 'ellipse'
  | 'feBlend'
  | 'feColorMatrix'
  | 'feComponentTransfer'
  | 'feComposite'
  | 'feConvolveMatrix'
  | 'feDiffuseLighting'
  | 'feDisplacementMap'
  | 'feDistantLight'
  | 'feFlood'
  | 'feFuncA'
  | 'feFuncB'
  | 'feFuncG'
  | 'feFuncR'
  | 'feGaussianBlur'
  | 'feImage'
  | 'feMerge'
  | 'feMergeNode'
  | 'feMorphology'
  | 'feOffset'
  | 'fePointLight'
  | 'feSpecularLighting'
  | 'feSpotLight'
  | 'feTile'
  | 'feTurbulence'
  | 'filter'
  | 'foreignObject'
  | 'g'
  | 'image'
  | 'line'
  | 'linearGradient'
  | 'marker'
  | 'mask'
  | 'metadata'
  | 'path'
  | 'pattern'
  | 'polygon'
  | 'polyline'
  | 'radialGradient'
  | 'rect'
  | 'stop'
  | 'switch'
  | 'symbol'
  | 'text'
  | 'textPath'
  | 'tspan'
  | 'use'
  | 'view';
