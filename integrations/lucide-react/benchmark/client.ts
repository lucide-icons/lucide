// Runs in the browser. `baseline` and `current` are resolved to the two builds by run.mts.
import { createElement, useState, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { LucideShapeRenderer } from 'lucide-react';
// @ts-expect-error Resolved by run.mts.
import { icons as baseline } from 'baseline';
// @ts-expect-error Resolved by run.mts.
import { icons as current } from 'current';
import { shapeRenderers } from './shapes.ts';

type IconProps = { size?: number; renderShape?: LucideShapeRenderer };
type Icons = Record<string, ComponentType<IconProps>>;
type Variant = { icons: Icons; renderShape?: LucideShapeRenderer };

const RENDERED_ICONS = 1000;
const WARMUP_ROUNDS = 25;
const ROUNDS = 75;

const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];

function measure({ icons, ...props }: Variant, names: string[]) {
  const components = Array.from(
    { length: RENDERED_ICONS },
    (_, index) => icons[names[index % names.length]],
  );
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  let update!: (size: number) => void;

  const App = () => {
    const [size, setSize] = useState(24);
    update = setSize;

    return components.map((component, key) => createElement(component, { key, size, ...props }));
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

/** Renders 1,000 icons, repeating the given names. The variants take turns, so all warm up alike. */
async function compare(variants: Record<string, Variant>, names: string[]) {
  const entries = Object.entries(variants).map(([name, variant]) => ({
    name,
    variant,
    firstRender: [] as number[],
    rerender: [] as number[],
  }));

  for (let round = 0; round < WARMUP_ROUNDS + ROUNDS; round++) {
    const first = round % entries.length;

    for (const entry of [...entries.slice(first), ...entries.slice(0, first)]) {
      const { firstRender, rerender } = measure(entry.variant, names);

      if (round >= WARMUP_ROUNDS) {
        entry.firstRender.push(firstRender);
        entry.rerender.push(rerender);
      }
    }

    // Let the browser finish its own work outside the measurements.
    await new Promise((resolve) => setTimeout(resolve));
  }

  return Object.fromEntries(
    entries.map(({ name, firstRender, rerender }) => [
      name,
      { firstRender: median(firstRender), rerender: median(rerender) },
    ]),
  );
}

Object.assign(window, {
  compareBuilds: (names: string[]) =>
    compare({ baseline: { icons: baseline }, current: { icons: current } }, names),
  compareShapeRenderers: (names: string[]) =>
    compare(
      Object.fromEntries(
        Object.entries(shapeRenderers).map(([name, renderShape]) => [
          name,
          { icons: current, renderShape },
        ]),
      ),
      names,
    ),
});
