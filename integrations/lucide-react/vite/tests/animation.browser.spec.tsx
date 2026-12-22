import { Camera, Check, setLucideProps } from 'lucide-react';
import { expect, onTestFinished, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { draw, HeartbeatIcon, ShutterIcon, SignalIcon, ZoomIcon } from '../src/AnimatedIcons';

/** Reads a value on every frame, after Motion updated the page. */
async function recordFrames<T>(duration: number, read: () => T) {
  const frames: T[] = [];
  const end = performance.now() + duration;

  while (performance.now() < end) {
    await new Promise(requestAnimationFrame);
    frames.push(read());
  }

  return frames;
}

const isAnimated = (values: string[]) => new Set(values).size > 2;

const POINTS = 200;

/** Measures which part of the line of a shape is painted, and in how many separate pieces. */
function measureStroke(shape: SVGGeometryElement) {
  const length = shape.getTotalLength();
  const points = Array.from({ length: POINTS + 1 }, (_, index) =>
    shape.getPointAtLength((length * index) / POINTS),
  );
  const painted = points.map((point) => shape.isPointInStroke(point));
  const isClosed = Math.hypot(points[0].x - points[POINTS].x, points[0].y - points[POINTS].y) < 0.1;

  return {
    progress: painted.filter(Boolean).length / painted.length,
    // Counts where a piece starts. In a closed shape, the first point follows the last one.
    pieces: painted.filter(
      (isPainted, index) =>
        isPainted && !(index === 0 ? isClosed && painted[POINTS] : painted[index - 1]),
    ).length,
  };
}

test('draws every shape as one growing line until it is complete', async () => {
  // Non-scaling strokes break the line into dashes, so the icons have to turn this default off.
  setLucideProps({ nonScalingStroke: true });
  onTestFinished(() => setLucideProps({}));

  const { container } = await render(
    <>
      <Check
        nonScalingStroke={false}
        renderShape={draw}
        size={96}
      />
      <Camera
        nonScalingStroke={false}
        renderShape={draw}
        size={96}
      />
    </>,
  );
  const shapes = Array.from(container.querySelectorAll<SVGGeometryElement>('svg > *'));
  expect(shapes.map((shape) => shape.tagName)).toEqual(['path', 'path', 'circle']);

  const frames = await recordFrames(1000, () => shapes.map(measureStroke));

  shapes.forEach((_, index) => {
    const strokes = frames.map((frame) => frame[index]);

    expect(strokes.some(({ progress }) => progress > 0.2 && progress < 0.8)).toBe(true);
    expect(Math.max(...strokes.map(({ pieces }) => pieces))).toBe(1);
    expect(strokes.at(-1)).toMatchObject({ progress: 1 });
  });
});

test('animates one shape and keeps the others', async () => {
  const screen = await render(<ShutterIcon />);
  const [path, circle] = screen.getByTestId('shutter-icon').element().children;

  expect(isAnimated(await recordFrames(400, () => getComputedStyle(circle).transform))).toBe(true);
  expect(path.getAttributeNames()).toEqual(['d']);
});

test('animates a wrapper around the original shape', async () => {
  const screen = await render(<HeartbeatIcon />);
  const [wrapper] = screen.getByTestId('heartbeat-icon').element().children;

  expect(wrapper.tagName).toBe('g');
  expect(wrapper.firstElementChild?.tagName).toBe('path');
  expect(isAnimated(await recordFrames(400, () => getComputedStyle(wrapper).transform))).toBe(true);
});

test('animates shapes from the state of the icon', async () => {
  const screen = await render(<SignalIcon />);
  const icon = screen.getByTestId('signal-icon');
  const [dot, ...arcs] = icon.element().children;
  const readOpacity = () => arcs.map((arc) => getComputedStyle(arc).opacity);

  expect(readOpacity()).toEqual(['0.3', '0.3', '0.3']);
  await icon.hover();
  const frames = await recordFrames(800, readOpacity);

  arcs.forEach((_, index) => expect(isAnimated(frames.map((frame) => frame[index]))).toBe(true));
  expect(dot.getAttributeNames()).toEqual(['d']);
});

test('animates the whole icon', async () => {
  const screen = await render(<ZoomIcon />);
  const icon = screen.getByTestId('zoom-icon');

  await icon.hover();
  await expect
    .poll(() => getComputedStyle(icon.element()).transform)
    .toBe('matrix(1.2, 0, 0, 1.2, 0, 0)');
});
