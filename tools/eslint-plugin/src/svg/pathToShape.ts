/**
 * Works out whether a `<path>` draws a circle or a (rounded) rectangle, the way Lucide Studio's
 * `pathsToElement` does, and what `<circle>` or `<rect>` would draw it instead.
 *
 * Only a path made of nothing else matches: one subpath of straight lines and circular arcs that
 * ends where it starts and goes around the shape exactly once.
 */

interface Point {
  x: number;
  y: number;
}

interface Line {
  type: 'L';
  from: Point;
  to: Point;
}

interface Arc {
  type: 'A';
  from: Point;
  to: Point;
  center: Point;
  r: number;
  /** The angle at `from`, and how far the arc turns from there. Positive is clockwise on screen. */
  startAngle: number;
  deltaAngle: number;
}

type Segment = Line | Arc;

/** How far apart two values may be and still be the same, well below the precision of 3. */
const EPSILON = 1e-3;

const same = (a: number, b: number) => Math.abs(a - b) < EPSILON;
const samePoint = (a: Point, b: Point) => same(a.x, b.x) && same(a.y, b.y);

/** A number the way SVGO writes it at a precision of 3: `.5`, not `0.5000000001`. */
const format = (value: number) =>
  String(Math.round(value * 1000) / 1000).replace(/^(-?)0\./, '$1.');

const ARGUMENTS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, A: 7, Z: 0 };
const NUMBER = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/iy;
const SEPARATOR = /[\s,]*/y;

/**
 * Parse `d` into absolute lines and arcs, or nothing if it has anything else: curves, more than
 * one subpath or syntax this does not understand.
 */
const parse = (d: string): { start: Point; segments: Segment[] } | undefined => {
  let index = 0;
  const skip = () => {
    SEPARATOR.lastIndex = index;
    SEPARATOR.test(d);
    index = SEPARATOR.lastIndex;
  };
  const number = () => {
    skip();
    NUMBER.lastIndex = index;
    const match = NUMBER.exec(d);
    if (!match) return undefined;
    index = NUMBER.lastIndex;
    return Number(match[0]);
  };
  // Arc flags are a single digit, so `a2 2 0 0110 10` has them without separators.
  const flag = () => {
    skip();
    const char = d[index];
    if (char !== '0' && char !== '1') return undefined;
    index++;
    return Number(char);
  };

  let start: Point | undefined;
  let current: Point = { x: 0, y: 0 };
  let closed = false;
  const segments: Segment[] = [];

  skip();
  while (index < d.length) {
    const letter = d[index];
    const command = letter.toUpperCase();
    if (!(command in ARGUMENTS)) return undefined;
    // A second subpath, or anything after closing the first.
    if (closed || (command === 'M') === (start !== undefined)) return undefined;
    const relative = letter !== command;
    index++;

    if (command === 'Z') {
      if (!start) return undefined;
      if (!samePoint(current, start)) segments.push({ type: 'L', from: current, to: start });
      current = start;
      closed = true;
      skip();
      continue;
    }

    // The arguments of a command can repeat, as in `h1 2` or `a1 1 0 0 0 1 1 1 1 0 0 0 1 1`.
    let first = true;
    do {
      const values: number[] = [];
      for (let i = 0; i < ARGUMENTS[command]; i++) {
        const value = command === 'A' && (i === 3 || i === 4) ? flag() : number();
        if (value === undefined) return undefined;
        values.push(value);
      }
      const dx = relative ? current.x : 0;
      const dy = relative ? current.y : 0;

      if (command === 'M' && first) {
        current = { x: values[0] + dx, y: values[1] + dy };
        start = current;
      } else if (command === 'A') {
        const to = { x: values[5] + dx, y: values[6] + dy };
        const [rx, ry, , largeArc, sweep] = values;
        // Only circular arcs. Its rotation does nothing to a circle.
        if (!same(Math.abs(rx), Math.abs(ry))) return undefined;
        const arc = toArc(current, to, Math.abs(rx), largeArc, sweep);
        if (!arc) return undefined;
        segments.push(arc);
        current = to;
      } else {
        // Including the pairs after the first of a moveto, which draw lines to them.
        const to = {
          x: command === 'V' ? current.x : values[0] + dx,
          y: command === 'H' ? current.y : values[command === 'V' ? 0 : 1] + dy,
        };
        if (!samePoint(current, to)) segments.push({ type: 'L', from: current, to });
        current = to;
      }

      first = false;
      skip();
      NUMBER.lastIndex = index;
    } while (index < d.length && NUMBER.test(d));
  }

  if (!start || !segments.length || !samePoint(current, start)) return undefined;
  return { start, segments };
};

/**
 * The center and angles of a circular arc, from its endpoints and flags. See
 * https://www.w3.org/TR/SVG11/implnote.html#ArcConversionEndpointToCenter, simplified for rx = ry.
 */
const toArc = (from: Point, to: Point, radius: number, largeArc: number, sweep: number) => {
  const halfX = (from.x - to.x) / 2;
  const halfY = (from.y - to.y) / 2;
  const halfChord = Math.hypot(halfX, halfY);
  // Leaving the arc out, as a renderer does when its ends are the same, changes the shape.
  if (halfChord < EPSILON || radius === 0) return undefined;
  // A radius too small to reach is scaled up until it does.
  const r = Math.max(radius, halfChord);

  // From the middle of the chord, the center lies at this distance along the perpendicular.
  let distance = Math.sqrt(Math.max(0, r * r - halfChord * halfChord)) / halfChord;
  if (largeArc === sweep) distance = -distance;
  const center = {
    x: (from.x + to.x) / 2 + distance * halfY,
    y: (from.y + to.y) / 2 - distance * halfX,
  };

  const startAngle = Math.atan2(from.y - center.y, from.x - center.x);
  let deltaAngle = Math.atan2(to.y - center.y, to.x - center.x) - startAngle;
  if (sweep && deltaAngle < 0) deltaAngle += 2 * Math.PI;
  if (!sweep && deltaAngle > 0) deltaAngle -= 2 * Math.PI;

  return { type: 'A', from, to, center, r, startAngle, deltaAngle } satisfies Arc;
};

const toCircle = (segments: Segment[]) => {
  if (!segments.every((segment) => segment.type === 'A')) return undefined;
  const [{ center, r }] = segments;
  if (segments.some((arc) => !samePoint(arc.center, center) || !same(arc.r, r))) return undefined;
  // Around once, in one direction. Back and forth also ends where it starts.
  const turned = segments.reduce((sum, arc) => sum + arc.deltaAngle, 0);
  if (!same(Math.abs(turned), 2 * Math.PI)) return undefined;

  return {
    name: 'circle',
    attributes: {
      cx: format(center.x),
      cy: format(center.y),
      r: format(r),
      ...(r <= 0.5 + EPSILON ? { fill: 'currentColor' } : {}),
    },
  };
};

const toRect = (segments: Segment[]) => {
  const arcs = segments.filter((segment) => segment.type === 'A');
  const r = arcs[0]?.r ?? 0;
  if (arcs.some((arc) => !same(arc.r, r))) return undefined;

  // The outer edges: where the lines are, and where the corners round off to.
  const xs = segments.flatMap((s) => (s.type === 'A' ? [s.center.x - r, s.center.x + r] : []));
  const ys = segments.flatMap((s) => (s.type === 'A' ? [s.center.y - r, s.center.y + r] : []));
  for (const { from, to } of segments) {
    xs.push(from.x, to.x);
    ys.push(from.y, to.y);
  }
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const width = x1 - x0;
  const height = y1 - y0;
  if (width < EPSILON || height < EPSILON || r > Math.min(width, height) / 2 + EPSILON) {
    return undefined;
  }

  // The rect without its rounded corners. Its outline is everything at distance r from it.
  const inner = { x0: x0 + r, x1: x1 - r, y0: y0 + r, y1: y1 - r };
  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
  const onOutline = ({ x, y }: Point) => {
    const distance = Math.hypot(x - clamp(x, inner.x0, inner.x1), y - clamp(y, inner.y0, inner.y1));
    // Without corners, the inner rect is the rect itself, and only its edges count.
    const inside =
      x > inner.x0 + EPSILON &&
      x < inner.x1 - EPSILON &&
      y > inner.y0 + EPSILON &&
      y < inner.y1 - EPSILON;
    return same(distance, r) && !inside;
  };

  const middle = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  let length = 0;
  let direction = 0;

  for (const segment of segments) {
    let point: Point;
    let tangent: Point;
    if (segment.type === 'L') {
      const { from, to } = segment;
      // Lines go along the edges, so they are straight across or straight down.
      if (!same(from.x, to.x) && !same(from.y, to.y)) return undefined;
      point = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
      tangent = { x: to.x - from.x, y: to.y - from.y };
      length += Math.hypot(tangent.x, tangent.y);
    } else {
      // Corners are quarter circles, and two of them make a half circle on a pill shape.
      const turned = Math.abs(segment.deltaAngle);
      if (!same(turned, Math.PI / 2) && !same(turned, Math.PI)) return undefined;
      const angle = segment.startAngle + segment.deltaAngle / 2;
      point = {
        x: segment.center.x + r * Math.cos(angle),
        y: segment.center.y + r * Math.sin(angle),
      };
      const sign = Math.sign(segment.deltaAngle);
      tangent = { x: -Math.sin(angle) * sign, y: Math.cos(angle) * sign };
      length += turned * r;
    }

    if (![segment.from, segment.to, point].every(onOutline)) return undefined;

    // Which way around the middle it goes. A rect is convex, so all the way around is one way.
    const cross = (point.x - middle.x) * tangent.y - (point.y - middle.y) * tangent.x;
    const side = Math.sign(cross);
    if (!side || (direction && side !== direction)) return undefined;
    direction = side;
  }

  // Around once, so no part of the outline is left out or drawn twice.
  const perimeter = 2 * (width + height) - 8 * r + 2 * Math.PI * r;
  if (Math.abs(length - perimeter) > 0.01) return undefined;

  return {
    name: 'rect',
    attributes: {
      width: format(width),
      height: format(height),
      x: format(x0),
      y: format(y0),
      ...(r > EPSILON ? { rx: format(r) } : {}),
    },
  };
};

/** The `<circle>` or `<rect>` that draws the same as a path with this `d`, if there is one. */
export const pathToShape = (d: string) => {
  const path = parse(d);
  if (!path) return undefined;
  return toCircle(path.segments) ?? toRect(path.segments);
};
