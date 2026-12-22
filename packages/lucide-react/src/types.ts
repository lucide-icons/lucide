import type { SVGProps, ForwardRefExoticComponent, ReactElement, RefAttributes } from 'react';
import type {
  LucideIconData as SharedLucideIconData,
  LucideIconNode as SharedLucideIconNode,
} from '@lucide/shared/types';

export type SVGAttributes = Partial<SVGProps<SVGSVGElement>>;

export type LucideIconNode = SharedLucideIconNode<string, SVGAttributes>;

export type LucideIconData = SharedLucideIconData<string, SVGAttributes>;

/**
 * @deprecated Use LucideIconNode instead.
 */
export type IconNode = LucideIconNode[];

interface LucideShapeAttributes {
  path: { d: string };
  circle: { cx: string | number; cy: string | number; r: string | number };
  ellipse: {
    cx: string | number;
    cy: string | number;
    rx: string | number;
    ry: string | number;
  };
  line: {
    x1: string | number;
    y1: string | number;
    x2: string | number;
    y2: string | number;
  };
  polyline: { points: string };
  polygon: { points: string };
  rect: {
    width: string | number;
    height: string | number;
    x?: string | number;
    y?: string | number;
    rx?: string | number;
    ry?: string | number;
  };
}

/**
 * The SVG elements that `renderShape` can customize.
 */
export type LucideShapeTag = keyof LucideShapeAttributes;

/**
 * The attributes of a shape.
 *
 * These are only the attributes that describe the shape, and not all SVG props. The event handlers
 * in `SVGProps` conflict with those of animation libraries, so the props could not be spread into
 * their components.
 */
export type LucideShapeProps<Tag extends LucideShapeTag = LucideShapeTag> = {
  [Name in Tag]: Readonly<
    LucideShapeAttributes[Name] & { fill?: string; vectorEffect?: 'non-scaling-stroke' }
  >;
}[Tag];

/**
 * A shape of an icon, as passed to `renderShape`. Checking `tag` narrows `props`.
 */
export type LucideShape = {
  [Tag in LucideShapeTag]: {
    /** The name of the SVG element. */
    readonly tag: Tag;
    /** The position of the shape in the icon. This can shift when the artwork of an icon changes. */
    readonly index: number;
    /** The attributes of the shape. */
    readonly props: LucideShapeProps<Tag>;
    /** The original element. It is created when this property is read. */
    readonly element: ReactElement;
  };
}[LucideShapeTag];

/**
 * Customizes how a shape is rendered. Return an element to replace the shape, `null` to hide it, or
 * `undefined` to keep it as it is.
 */
export type LucideShapeRenderer = (shape: LucideShape) => ReactElement | null | undefined;

/**
 * The default props that can be set for all icons.
 */
export interface LucideConfig {
  size?: string | number;
  color?: string;
  strokeWidth?: string | number;
  nonScalingStroke?: boolean;
  className?: string;
}

type ElementAttributes = RefAttributes<SVGSVGElement> & SVGAttributes;

export interface LucideProps extends ElementAttributes {
  size?: string | number;
  nonScalingStroke?: boolean;
  /** Customizes how each shape of the icon is rendered, for example to animate it. */
  renderShape?: LucideShapeRenderer;
}

export type LucideIcon = ForwardRefExoticComponent<
  Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
>;
