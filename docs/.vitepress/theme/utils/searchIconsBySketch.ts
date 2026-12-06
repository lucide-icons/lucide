import toPath from 'element-to-path';
import type { IconNode, SketchPoint } from '../types';
import { getDistances, getStrokeLayout, GRID_SIZE, MAX_DISTANCE } from './sketchGrid.ts';

const RASTER_SIZE = 72;
const RESULT_LIMIT = 48;
const SHORTLIST_SIZE = 144;
const ROTATIONS = [0, -12, 12];
const VERTICAL_SCALES = [1, 0.82, 1.22, 1.5];
const DIRECTIONS: SketchPoint[] = [
  [3, 0],
  [2, 2],
  [0, 3],
  [-2, 2],
];

interface StrokeShape {
  pixels: number[];
  distances: Float32Array;
  directions: Uint8Array;
  directionalDistances: Float32Array[];
  directionFrequency: Float32Array;
}

interface Shape extends StrokeShape {
  enclosedRegions: number;
  relaxedRegions: number;
  detachedInkFraction: number;
  interiorPixelCount: number;
  interior?: StrokeShape;
}

function normalizeStrokes(strokes: SketchPoint[][]) {
  const pixels = new Set<number>();
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;

  for (const stroke of strokes) {
    for (const [x, y] of stroke) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }

  if (!Number.isFinite(left)) return pixels;

  const width = right - left;
  const height = bottom - top;
  const scale = (GRID_SIZE - 5) / Math.max(width, height, 1);
  const offsetX = (GRID_SIZE - 1 - width * scale) / 2;
  const offsetY = (GRID_SIZE - 1 - height * scale) / 2;

  for (const stroke of strokes) {
    let previous: SketchPoint | undefined;

    for (const [x, y] of stroke) {
      const currentX = (x - left) * scale + offsetX;
      const currentY = (y - top) * scale + offsetY;

      if (previous) {
        const [previousX, previousY] = previous;
        const steps = Math.ceil(Math.hypot(currentX - previousX, currentY - previousY));

        for (let step = 0; step < steps; step++) {
          const sampleX = Math.round(previousX + ((currentX - previousX) * step) / steps);
          const sampleY = Math.round(previousY + ((currentY - previousY) * step) / steps);
          pixels.add(sampleY * GRID_SIZE + sampleX);
        }
      }

      pixels.add(Math.round(currentY) * GRID_SIZE + Math.round(currentX));
      previous = [currentX, currentY];
    }
  }

  return pixels;
}

function getStrokeShape(pixels: Set<number>): StrokeShape {
  const mask = new Uint8Array(GRID_SIZE * GRID_SIZE);

  for (const pixel of pixels) {
    mask[pixel] = 1;
  }

  const directions = new Uint8Array(mask.length);
  const directionalPixels = DIRECTIONS.map(() => [] as number[]);
  const directionFrequency = new Float32Array(DIRECTIONS.length);

  for (const pixel of pixels) {
    const x = pixel % GRID_SIZE;
    const y = Math.floor(pixel / GRID_SIZE);
    const strengths = DIRECTIONS.map(
      ([dx, dy]) => sampleStroke(mask, x, y, dx, dy) + sampleStroke(mask, x, y, -dx, -dy),
    );
    const strongest = Math.max(...strengths);
    const directionsAtPixel = strengths.filter((strength) => strength === strongest).length;

    for (const [direction, strength] of strengths.entries()) {
      if (strength === strongest) {
        directions[pixel] |= 1 << direction;
        directionalPixels[direction].push(pixel);
        directionFrequency[direction] += 1 / (directionsAtPixel * pixels.size);
      }
    }
  }

  return {
    pixels: [...pixels],
    distances: getDistances(pixels),
    directions,
    directionalDistances: directionalPixels.map(getDistances),
    directionFrequency,
  };
}

function getShape(strokes: SketchPoint[][]): Shape | undefined {
  const pixels = normalizeStrokes(strokes);

  if (!pixels.size) return;

  const shape = getStrokeShape(pixels);
  const { interiorPixels, ...layout } = getStrokeLayout(shape.pixels);
  let interior: StrokeShape | undefined;

  if (interiorPixels.length > 6) {
    const interiorStrokes = interiorPixels.map<SketchPoint[]>((pixel) => [
      [pixel % GRID_SIZE, Math.floor(pixel / GRID_SIZE)],
    ]);
    interior = getStrokeShape(normalizeStrokes(interiorStrokes));
  }

  return { ...shape, ...layout, interior, interiorPixelCount: interiorPixels.length };
}

function sampleStroke(mask: Uint8Array, x: number, y: number, dx: number, dy: number) {
  const sampleX = x + dx;
  const sampleY = y + dy;

  if (sampleX < 1 || sampleX >= GRID_SIZE - 1 || sampleY < 1 || sampleY >= GRID_SIZE - 1) return 0;

  const pixel = sampleY * GRID_SIZE + sampleX;
  const perpendicular = Math.sign(dx) * GRID_SIZE - Math.sign(dy);

  return mask[pixel] * 2 + mask[pixel - perpendicular] + mask[pixel + perpendicular];
}

export function indexIcons(icons: IconNode[]) {
  const canvas = new OffscreenCanvas(RASTER_SIZE, RASTER_SIZE);
  const context = canvas.getContext('2d', { willReadFrequently: true });

  if (!context) throw new Error('Could not create an icon search canvas');

  context.scale(RASTER_SIZE / 24, RASTER_SIZE / 24);
  context.lineWidth = 0.6;
  context.lineJoin = 'round';
  context.lineCap = 'round';

  return icons.map((icon) => {
    context.clearRect(0, 0, 24, 24);

    for (const [name, attributes] of icon) {
      context.stroke(new Path2D(toPath({ name, attributes })));
    }

    const { data } = context.getImageData(0, 0, RASTER_SIZE, RASTER_SIZE);
    const points: SketchPoint[][] = [];

    for (let pixel = 0; pixel < RASTER_SIZE * RASTER_SIZE; pixel++) {
      if (data[pixel * 4 + 3] >= 128) {
        points.push([[pixel % RASTER_SIZE, Math.floor(pixel / RASTER_SIZE)]]);
      }
    }

    return getShape(points);
  });
}

function averageDistance(from: StrokeShape, to: StrokeShape) {
  let sum = 0;
  let totalWeight = 0;

  for (const pixel of from.pixels) {
    const directions = from.directions[pixel];
    let directedDistance = MAX_DISTANCE;

    for (let direction = 0; direction < DIRECTIONS.length; direction++) {
      if (directions & (1 << direction)) {
        directedDistance = Math.min(directedDistance, to.directionalDistances[direction][pixel]);
      }
    }

    const weight = 1 + (1 - Math.abs(((pixel % GRID_SIZE) / (GRID_SIZE - 1)) * 2 - 1));
    sum += weight * (to.distances[pixel] + directedDistance);
    totalWeight += weight;
  }

  return sum / totalWeight;
}

function getDirectionDifference(sketch: StrokeShape, icon: StrokeShape) {
  return sketch.directionFrequency.reduce(
    (sum, frequency, direction) => sum + Math.abs(frequency - icon.directionFrequency[direction]),
    0,
  );
}

function compareInteriors(sketch: Shape, icon: Shape) {
  if (sketch.interior && icon.interior) {
    return Math.min(
      7,
      (averageDistance(sketch.interior, icon.interior) +
        averageDistance(icon.interior, sketch.interior)) *
        0.6 +
        getDirectionDifference(sketch.interior, icon.interior) * 2,
    );
  }

  if (sketch.interior || icon.interior) {
    return Math.min(5, Math.max(sketch.interiorPixelCount, icon.interiorPixelCount) / 6);
  }

  return 0;
}

function compareShapes(sketch: Shape, icon: Shape) {
  const regionDifference = Math.min(
    Math.abs(sketch.enclosedRegions - icon.enclosedRegions),
    Math.abs(sketch.relaxedRegions - icon.enclosedRegions),
  );
  const detachedInkDifference = Math.abs(sketch.detachedInkFraction - icon.detachedInkFraction);

  // The reverse distance gives extra weight to details the sketch does not contain
  return (
    averageDistance(sketch, icon) +
    averageDistance(icon, sketch) * 1.2 +
    getDirectionDifference(sketch, icon) * 5 +
    regionDifference * 0.6 +
    compareInteriors(sketch, icon) * 0.4 +
    detachedInkDifference * 4
  );
}

function getSketchVariants(strokes: SketchPoint[][]) {
  const variants = [];

  for (const rotation of ROTATIONS) {
    const radians = (rotation * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);

    for (const scale of VERTICAL_SCALES) {
      if (rotation === 0 && scale === 1) continue;

      const transformed = strokes.map((stroke) =>
        stroke.map<SketchPoint>(([x, y]) => [x * cos - y * sin, (x * sin + y * cos) * scale]),
      );
      const shape = getShape(transformed);

      if (shape) {
        const penalty = Math.abs(Math.log(scale)) * 1.5 + Math.abs(rotation) * 0.035;
        variants.push({ shape, penalty });
      }
    }
  }

  return variants;
}

export function searchIconsBySketch(
  strokes: SketchPoint[][],
  index: ReturnType<typeof indexIcons>,
) {
  const sketch = getShape(strokes);

  if (!sketch || sketch.pixels.length < 2) return [];

  const scores = [];

  for (const [iconIndex, icon] of index.entries()) {
    if (icon) {
      scores.push({ iconIndex, icon, score: compareShapes(sketch, icon) });
    }
  }

  // Try alternate proportions and a small tilt only for plausible matches
  const shortlist = scores.sort((a, b) => a.score - b.score).slice(0, SHORTLIST_SIZE);
  const variants = getSketchVariants(strokes);

  for (const match of shortlist) {
    for (const { shape, penalty } of variants) {
      match.score = Math.min(match.score, compareShapes(shape, match.icon) + penalty);
    }
  }

  return shortlist
    .sort((a, b) => a.score - b.score)
    .slice(0, RESULT_LIMIT)
    .map(({ iconIndex }) => iconIndex);
}
