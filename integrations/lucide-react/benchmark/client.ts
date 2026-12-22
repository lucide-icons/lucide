// Runs in the browser. `baseline` and `current` are resolved to the two builds by run.mts.
import { createElement, useState, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
// @ts-expect-error Resolved by run.mts.
import { icons as baseline } from 'baseline';
// @ts-expect-error Resolved by run.mts.
import { icons as current } from 'current';

type Icons = Record<string, ComponentType<{ size?: number }>>;
type Build = 'baseline' | 'current';

const builds: Record<Build, Icons> = { baseline, current };
const RENDERED_ICONS = 1000;
const WARMUP_ROUNDS = 25;
const ROUNDS = 75;

const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];

function measure(components: ComponentType<{ size?: number }>[]) {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  let update!: (size: number) => void;

  const App = () => {
    const [size, setSize] = useState(24);
    update = setSize;

    return components.map((component, key) => createElement(component, { key, size }));
  };

  const time = (callback: () => void) => {
    const start = performance.now();
    flushSync(callback);
    return performance.now() - start;
  };

  const firstRender = time(() => root.render(createElement(App)));
  const rerender = time(() => update(32));

  root.unmount();
  container.remove();

  return { firstRender, rerender };
}

/** Renders 1,000 icons, repeating the given names. The builds take turns, so both warm up alike. */
async function benchmark(names: string[]) {
  const samples = {
    baseline: { firstRender: [] as number[], rerender: [] as number[] },
    current: { firstRender: [] as number[], rerender: [] as number[] },
  };

  for (let round = 0; round < WARMUP_ROUNDS + ROUNDS; round++) {
    const order: Build[] = round % 2 ? ['baseline', 'current'] : ['current', 'baseline'];

    for (const build of order) {
      const components = Array.from(
        { length: RENDERED_ICONS },
        (_, index) => builds[build][names[index % names.length]],
      );
      const { firstRender, rerender } = measure(components);

      if (round >= WARMUP_ROUNDS) {
        samples[build].firstRender.push(firstRender);
        samples[build].rerender.push(rerender);
      }
    }

    // Let the browser finish its own work outside the measurements.
    await new Promise((resolve) => setTimeout(resolve));
  }

  const summarize = (build: Build) => ({
    firstRender: median(samples[build].firstRender),
    rerender: median(samples[build].rerender),
  });

  return { baseline: summarize('baseline'), current: summarize('current') };
}

Object.assign(window, { benchmark });
