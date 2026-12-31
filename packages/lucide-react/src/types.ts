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

/** The attributes that describe the geometry of each shape. */
type ShapeGeometry = {
  circle: 'cx' | 'cy' | 'r';
  ellipse: 'cx' | 'cy' | 'rx' | 'ry';
  line: 'x1' | 'y1' | 'x2' | 'y2';
  path: 'd';
  polygon: 'points';
  polyline: 'points';
  rect: 'x' | 'y' | 'width' | 'height' | 'rx' | 'ry';
};

/** The attributes any shape can have. */
type ShapePresentation =
  | 'className'
  | 'fill'
  | 'fillOpacity'
  | 'fillRule'
  | 'opacity'
  | 'pathLength'
  | 'stroke'
  | 'strokeDasharray'
  | 'strokeDashoffset'
  | 'strokeLinecap'
  | 'strokeLinejoin'
  | 'strokeOpacity'
  | 'strokeWidth'
  | 'transform'
  | 'vectorEffect';

/** The SVG elements Lucide icons are drawn with. */
export type LucideShapeTag = keyof ShapeGeometry;

/**
 * The React attributes of a shape. They hold no `key`, event handlers or `style`, so they can be
 * spread into an SVG element or into an animated one, such as `motion.path`.
 */
export type LucideShapeProps<Tag extends LucideShapeTag = LucideShapeTag> = Tag extends unknown
  ? Readonly<Pick<SVGAttributes, ShapeGeometry[Tag] | ShapePresentation>>
  : never;

/**
 * A shape of an icon, as passed to `renderShape`. Checking `tag` narrows `props`.
 */
export type LucideShape = {
  [Tag in LucideShapeTag]: {
    /** The SVG element of the shape. */
    readonly tag: Tag;
    /**
     * The position of the shape in the original SVG, starting at 0. Hiding another shape doesn't
     * change it, but a new version of the artwork can.
     */
    readonly index: number;
    /** The attributes of the shape, including the `vectorEffect` set by `nonScalingStroke`. */
    readonly props: LucideShapeProps<Tag>;
    /**
     * The original element. It is created when you first read it, and reading it again in the
     * same call returns the same element. Destructuring it also reads it.
     */
    readonly element: ReactElement;
  };
}[LucideShapeTag];

/**
 * Renders one shape of an icon. Return an element to replace or wrap the shape, `null` to hide it,
 * or `undefined` to keep the original.
 */
export type LucideShapeRenderer = (shape: LucideShape) => ReactElement | null | undefined;

type ElementAttributes = RefAttributes<SVGSVGElement> & SVGAttributes;

export interface LucideProps extends ElementAttributes {
  size?: string | number;
  nonScalingStroke?: boolean;
  /** Replaces the `lucide` class. The `lucide-<name>` classes are kept. */
  defaultClass?: string;
  /**
   * Called for every shape of the icon, to animate, replace, wrap or hide it. The `children` of the
   * icon are not passed to it.
   */
  renderShape?: LucideShapeRenderer;
}

export type LucideIcon = ForwardRefExoticComponent<
  Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
>;
