export const GRID_SIZE = 32;

const GRID_AREA = GRID_SIZE * GRID_SIZE;
const NEIGHBORS = [
  -GRID_SIZE - 1,
  -GRID_SIZE,
  -GRID_SIZE + 1,
  -1,
  1,
  GRID_SIZE - 1,
  GRID_SIZE,
  GRID_SIZE + 1,
];
const NEIGHBORHOOD = [0, ...NEIGHBORS];

function joinNearbyEndpoints(mask: Uint8Array, pixels: number[]) {
  const endpoints = pixels.filter(
    (pixel) => NEIGHBORS.filter((offset) => mask[pixel + offset]).length === 1,
  );
  const closestEndpoints = endpoints.map((start) => {
    let closest = -1;
    let distance = 3.25;

    for (const end of endpoints) {
      if (start === end) continue;

      const gap = Math.hypot(
        (start % GRID_SIZE) - (end % GRID_SIZE),
        Math.floor(start / GRID_SIZE) - Math.floor(end / GRID_SIZE),
      );

      if (gap < distance) {
        distance = gap;
        closest = end;
      }
    }

    return closest;
  });

  for (const [index, start] of endpoints.entries()) {
    const end = closestEndpoints[index];

    if (end <= start || closestEndpoints[endpoints.indexOf(end)] !== start) continue;

    const x = start % GRID_SIZE;
    const y = Math.floor(start / GRID_SIZE);
    const dx = (end % GRID_SIZE) - x;
    const dy = Math.floor(end / GRID_SIZE) - y;
    const steps = Math.ceil(Math.hypot(dx, dy));

    for (let step = 1; step < steps; step++) {
      const sampleX = Math.round(x + (dx * step) / steps);
      const sampleY = Math.round(y + (dy * step) / steps);
      mask[sampleY * GRID_SIZE + sampleX] = 1;
    }
  }
}

function closeNarrowGaps(mask: Uint8Array) {
  const expanded = new Uint8Array(GRID_AREA);
  const closed = new Uint8Array(GRID_AREA);

  for (let y = 1; y < GRID_SIZE - 1; y++) {
    for (let x = 1; x < GRID_SIZE - 1; x++) {
      const pixel = y * GRID_SIZE + x;
      expanded[pixel] = Number(NEIGHBORHOOD.some((offset) => mask[pixel + offset]));
    }
  }

  for (let y = 1; y < GRID_SIZE - 1; y++) {
    for (let x = 1; x < GRID_SIZE - 1; x++) {
      const pixel = y * GRID_SIZE + x;
      closed[pixel] = Number(NEIGHBORHOOD.every((offset) => expanded[pixel + offset]));
    }
  }

  return closed;
}

function getBackgroundRegions(mask: Uint8Array) {
  const queue = new Uint16Array(GRID_AREA);
  let outside: Uint16Array | undefined;
  let enclosedRegions = 0;

  for (let start = 0; start < mask.length; start++) {
    if (mask[start]) continue;

    let tail = 1;
    queue[0] = start;
    mask[start] = 1;

    for (let head = 0; head < tail; head++) {
      const pixel = queue[head];
      const x = pixel % GRID_SIZE;

      if (x > 0 && !mask[pixel - 1]) {
        queue[tail++] = pixel - 1;
        mask[pixel - 1] = 1;
      }

      if (x < GRID_SIZE - 1 && !mask[pixel + 1]) {
        queue[tail++] = pixel + 1;
        mask[pixel + 1] = 1;
      }

      if (pixel >= GRID_SIZE && !mask[pixel - GRID_SIZE]) {
        queue[tail++] = pixel - GRID_SIZE;
        mask[pixel - GRID_SIZE] = 1;
      }

      if (pixel < mask.length - GRID_SIZE && !mask[pixel + GRID_SIZE]) {
        queue[tail++] = pixel + GRID_SIZE;
        mask[pixel + GRID_SIZE] = 1;
      }
    }

    if (start === 0) {
      outside = queue.slice(0, tail);
    } else if (tail > 4) {
      // Tiny pockets can be rasterization artifacts
      enclosedRegions++;
    }
  }

  return { enclosedRegions, outside };
}

function getDetachedInkFraction(mask: Uint8Array) {
  const queue = new Uint16Array(GRID_AREA);
  let largestStroke = 0;
  let totalInk = 0;

  for (let start = 0; start < mask.length; start++) {
    if (!mask[start]) continue;

    let tail = 1;
    queue[0] = start;
    mask[start] = 0;

    for (let head = 0; head < tail; head++) {
      const pixel = queue[head];

      for (const offset of NEIGHBORS) {
        const neighbor = pixel + offset;

        if (mask[neighbor]) {
          queue[tail++] = neighbor;
          mask[neighbor] = 0;
        }
      }
    }

    largestStroke = Math.max(largestStroke, tail);
    totalInk += tail;
  }

  return 1 - largestStroke / totalInk;
}

export function getStrokeLayout(pixels: number[]) {
  const mask = new Uint8Array(GRID_AREA);

  for (const pixel of pixels) {
    mask[pixel] = 1;
  }

  const { enclosedRegions } = getBackgroundRegions(mask.slice());

  // Use repaired gaps for topology only so the drawing stays the same for stroke distances
  joinNearbyEndpoints(mask, pixels);
  const { enclosedRegions: relaxedRegions, outside } = getBackgroundRegions(closeNarrowGaps(mask));
  const detachedInkFraction = getDetachedInkFraction(mask);
  let interiorPixels: number[] = [];

  if (outside && GRID_AREA - outside.length > Math.max(100, pixels.length * 1.6)) {
    const distances = getDistances(outside);
    interiorPixels = pixels.filter((pixel) => distances[pixel] >= 2.4);
  }

  return { enclosedRegions, relaxedRegions, detachedInkFraction, interiorPixels };
}

export const MAX_DISTANCE = 8;

export function getDistances(pixels: Iterable<number>) {
  const distances = new Float32Array(GRID_AREA).fill(MAX_DISTANCE);

  for (const pixel of pixels) {
    distances[pixel] = 0;
  }

  // Two passes give the distance to the nearest stroke at every grid cell
  for (let pixel = 0; pixel < distances.length; pixel++) {
    const column = pixel % GRID_SIZE;
    distances[pixel] = Math.min(
      distances[pixel],
      column > 0 ? distances[pixel - 1] + 1 : Infinity,
      (distances[pixel - GRID_SIZE] ?? Infinity) + 1,
      column > 0 ? (distances[pixel - GRID_SIZE - 1] ?? Infinity) + Math.SQRT2 : Infinity,
      column < GRID_SIZE - 1
        ? (distances[pixel - GRID_SIZE + 1] ?? Infinity) + Math.SQRT2
        : Infinity,
    );
  }

  for (let pixel = distances.length - 1; pixel >= 0; pixel--) {
    const column = pixel % GRID_SIZE;
    distances[pixel] = Math.min(
      distances[pixel],
      column < GRID_SIZE - 1 ? distances[pixel + 1] + 1 : Infinity,
      (distances[pixel + GRID_SIZE] ?? Infinity) + 1,
      column > 0 ? (distances[pixel + GRID_SIZE - 1] ?? Infinity) + Math.SQRT2 : Infinity,
      column < GRID_SIZE - 1
        ? (distances[pixel + GRID_SIZE + 1] ?? Infinity) + Math.SQRT2
        : Infinity,
    );
  }

  return distances;
}
