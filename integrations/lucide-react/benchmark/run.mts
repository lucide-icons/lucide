/**
 * Compares two production builds of lucide-react: markup, exports, bundle size and speed.
 *
 *   pnpm benchmark --baseline <package directory> [options]
 *
 *   --current <package directory>  The build to compare. Defaults to packages/lucide-react.
 *   --output <file>                Saves the results as JSON.
 *   --chromium <executable>        Uses another browser than the one Playwright installs.
 *
 * It exits with an error when the markup of an icon differs or a bundle is larger than the
 * baseline. Timings vary too much between runs for that. See ../README.md.
 */
import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build, type BuildOptions, type Plugin } from 'esbuild';
import { chromium, type Browser } from 'playwright';
import type { ShapeRendererName } from './shapes.ts';

const { values: args } = parseArgs({
  options: {
    baseline: { type: 'string' },
    current: { type: 'string', default: '../../../packages/lucide-react' },
    output: { type: 'string' },
    chromium: { type: 'string' },
  },
});

if (!args.baseline) {
  throw new Error('Pass the directory of a built lucide-react package with --baseline.');
}

const directories = {
  baseline: path.resolve(args.baseline),
  current: path.resolve(import.meta.dirname, args.current),
};

type Build = keyof typeof directories;
type PerBuild<T> = Record<Build, T>;

const builds = Object.keys(directories) as Build[];

const perBuild = async <T,>(callback: (build: Build) => T | Promise<T>) =>
  Object.fromEntries(
    await Promise.all(builds.map(async (name) => [name, await callback(name)])),
  ) as PerBuild<T>;

const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
const round = (value: number) => Math.round(value * 100) / 100;

/** Resolves `baseline` and `current` to the ESM entry of each build. */
const resolveBuilds: Plugin = {
  name: 'resolve-builds',
  setup({ onResolve }) {
    onResolve({ filter: /^(baseline|current)$/ }, ({ path: name }) => ({
      path: path.join(directories[name as Build], 'dist/esm/lucide-react.mjs'),
      sideEffects: false,
    }));
  },
};

type ReactMode = 'bundled' | 'external' | 'global';

/**
 * Makes both builds use the React of this package. Otherwise a build in another workspace would
 * bring its own copy. `global` uses the React of the page, so only the icons are measured.
 */
const resolveReact = (mode: ReactMode): Plugin => ({
  name: 'resolve-react',
  setup({ onResolve, onLoad, resolve }) {
    onResolve({ filter: /^react$/ }, ({ kind, pluginData }) => {
      if (pluginData === 'resolved') return undefined;
      if (mode === 'external') return { path: 'react', external: true };
      if (mode === 'global') return { path: 'react', namespace: 'global-react' };

      return resolve('react', {
        kind,
        resolveDir: import.meta.dirname,
        pluginData: 'resolved',
      });
    });
    onLoad({ filter: /.*/, namespace: 'global-react' }, () => ({
      contents: 'module.exports = globalThis.React;',
    }));
  },
});

async function bundle(
  contents: string,
  { react = 'bundled', ...options }: BuildOptions & { react?: ReactMode } = {},
) {
  const { outputFiles } = await build({
    stdin: { contents, resolveDir: import.meta.dirname, loader: 'ts' },
    bundle: true,
    minify: true,
    write: false,
    format: 'esm',
    legalComments: 'none',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [resolveBuilds, resolveReact(react)],
    ...options,
  });

  return outputFiles![0].text;
}

const importIcons = (name: Build, icons: string[]) => {
  const aliases = icons.map((icon, index) => `${icon} as Icon${index}`);

  return `import { ${aliases.join(', ')} } from '${name}';
    globalThis.icons = [${icons.map((_, index) => `Icon${index}`).join(', ')}];`;
};

/** Evenly spread over the alphabet, so the selection does not favor one kind of icon. */
const pick = (names: string[], count: number) =>
  Array.from({ length: count }, (_, index) => names[Math.floor((index * names.length) / count)]);

/* Markup, exports and server rendering */

const propCases = (createElement: typeof import('react').createElement) => [
  {},
  { size: 48, stroke: 'red', strokeWidth: 4, className: 'a  b a' },
  { size: 48, width: 10, color: 'blue', role: 'img' },
  { nonScalingStroke: true, 'aria-label': 'Icon' },
  { color: '', className: '', 'aria-hidden': false },
  { id: 'icon', viewBox: '0 0 12 12', fill: 'red', style: { top: 1 } },
  { children: createElement('title', null, 'Icon') },
];

async function measureServer() {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'lucide-benchmark-'));
  const file = path.join(directory, 'server.cjs');

  try {
    const code = await bundle(
      `export * as baseline from 'baseline';
       export * as current from 'current';
       export { shapeRenderers } from './shapes.ts';
       export { createElement } from 'react';
       export { renderToStaticMarkup } from 'react-dom/server';`,
      { platform: 'node', format: 'cjs', minify: false },
    );
    await writeFile(file, code);

    const { default: server } = await import(pathToFileURL(file).href);
    const { createElement, renderToStaticMarkup, shapeRenderers } = server;
    const names = Object.keys(server.baseline.icons).filter((name) => name in server.current.icons);

    const cases = propCases(createElement);
    const differences = names.flatMap((name) =>
      cases.flatMap((props) => {
        const [baseline, current] = builds.map((version) =>
          renderToStaticMarkup(createElement(server[version].icons[name], props)),
        );

        return baseline === current ? [] : [{ name, props, baseline, current }];
      }),
    );

    const icons = pick(names, 1000);

    /** Renders 1,000 different icons. The variants take turns, so all warm up alike. */
    const compare = <Name extends string>(
      variants: Record<Name, { version: Build; renderShape?: unknown }>,
    ) => {
      const entries = Object.entries(variants) as [Name, (typeof variants)[Name]][];
      const samples = Object.fromEntries(entries.map(([name]) => [name, [] as number[]]));

      for (let index = 0; index < 200; index++) {
        const first = index % entries.length;

        for (const [name, variant] of [...entries.slice(first), ...entries.slice(0, first)]) {
          const { version, ...props } = variant;
          const element = createElement(
            'div',
            null,
            ...icons.map((icon) => createElement(server[version].icons[icon], props)),
          );
          const start = performance.now();
          renderToStaticMarkup(element);

          if (index >= 50) {
            samples[name].push(performance.now() - start);
          }
        }
      }

      return Object.fromEntries(
        entries.map(([name]) => [name, round(median(samples[name]))]),
      ) as Record<Name, number>;
    };

    return {
      names,
      markup: { icons: names.length, propCombinations: cases.length, differences },
      serverRender: compare({ baseline: { version: 'baseline' }, current: { version: 'current' } }),
      shapesServerRender: compare(
        Object.fromEntries(
          Object.entries(shapeRenderers).map(([name, renderShape]) => [
            name,
            { version: 'current', renderShape },
          ]),
        ) as Record<ShapeRendererName, { version: Build; renderShape?: unknown }>,
      ),
      exports: await perBuild((name) => {
        const components = new Set(Object.values(server[name].icons));

        return {
          icons: Object.keys(server[name].icons).length,
          total: Object.keys(server[name]).length,
          other: Object.keys(server[name]).filter((key) => !components.has(server[name][key])),
        };
      }),
    };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

/** Measures how long Node takes to load the package, in a new process for every sample. */
function measureNodeLoad() {
  const script = `
    const load = require('node:module').createRequire(process.argv[1] + '/');
    load('react');
    const start = performance.now();
    load('./dist/cjs/lucide-react.js');
    console.log(performance.now() - start);
  `;
  const samples: PerBuild<number[]> = { baseline: [], current: [] };

  for (let index = 0; index < 20; index++) {
    for (const name of index % 2 ? builds : builds.toReversed()) {
      const output = execFileSync(process.execPath, ['--eval', script, directories[name]], {
        env: { ...process.env, NODE_ENV: 'production' },
      });
      samples[name].push(Number(output));
    }
  }

  return perBuild((name) => round(median(samples[name])));
}

/** Lists the modules that opt out of Server Components. */
const findClientModules = async (name: Build) => {
  const directory = directories[name];
  const files = (await readdir(path.join(directory, 'dist'), { recursive: true }))
    .filter((file) => /\.m?js$/.test(file))
    .map((file) => path.join('dist', file));

  const isClient = await Promise.all(
    files.map(async (file) =>
      /^['"]use client['"]/m.test(await readFile(path.join(directory, file), 'utf8')),
    ),
  );

  return files.filter((_, index) => isClient[index]).sort();
};

/* Bundle size */

const measureSize = (names: string[]) =>
  Promise.all(
    [1, 10, 100].map(async (count) => ({
      icons: count,
      ...(await perBuild(async (name) => {
        const code = await bundle(importIcons(name, pick(names, count)), { react: 'external' });

        return { minified: Buffer.byteLength(code), gzipped: gzipSync(code, { level: 9 }).length };
      })),
    })),
  );

/* Browser */

type RenderTimes = { firstRender: number; rerender: number };

async function measureBrowser(browser: Browser, names: string[]) {
  const code = await bundle(`import './client.ts';`, { format: 'iife' });

  const run = async <Name extends string>(
    benchmark: 'compareBuilds' | 'compareShapeRenderers',
    differentIcons: number,
  ) => {
    const page = await browser.newPage();
    await page.setContent('<!doctype html><title>Benchmark</title>');
    await page.addScriptTag({ content: code });

    const result: Record<string, RenderTimes> = await page.evaluate(
      // @ts-expect-error Defined by client.ts.
      ([name, selection]) => window[name](selection),
      [benchmark, pick(names, differentIcons)] as const,
    );
    await page.close();

    return Object.fromEntries(
      Object.entries(result).map(([name, { firstRender, rerender }]) => [
        name,
        { firstRender: round(firstRender), rerender: round(rerender) },
      ]),
    ) as Record<Name, RenderTimes>;
  };

  const render = [];

  for (const differentIcons of [1, 20, 1000]) {
    render.push({ differentIcons, ...(await run<Build>('compareBuilds', differentIcons)) });
  }

  return { render, shapes: await run<ShapeRendererName>('compareShapeRenderers', 1000) };
}

/** Measures how long the modules of all icons take to run, in a new page for every sample. */
async function measureEvaluation(browser: Browser, names: string[]) {
  const react = await bundle(`import * as React from 'react'; globalThis.React = React;`, {
    format: 'iife',
  });
  const code = await perBuild((name) =>
    bundle(importIcons(name, names), { format: 'iife', react: 'global' }),
  );
  const samples: PerBuild<number[]> = { baseline: [], current: [] };

  for (let index = 0; index < 20; index++) {
    for (const name of index % 2 ? builds : builds.toReversed()) {
      const page = await browser.newPage();
      await page.evaluate(react);
      samples[name].push(
        await page.evaluate((source) => {
          const start = performance.now();
          (0, eval)(source);
          return performance.now() - start;
        }, code[name]),
      );
      await page.close();
    }
  }

  return perBuild((name) => round(median(samples[name])));
}

/* Report */

const { names, markup, exports, serverRender, shapesServerRender } = await measureServer();
const [size, clientModules] = await Promise.all([measureSize(names), perBuild(findClientModules)]);

const browser = await chromium.launch({ executablePath: args.chromium });
const chromiumVersion = browser.version();
// One at a time, so the measurements do not compete for the CPU.
const nodeLoad = await measureNodeLoad();
const evaluation = await measureEvaluation(browser, names);
const { render, shapes } = await measureBrowser(browser, names);
await browser.close();

const [difference] = markup.differences;
const largerBundles = size.filter(
  ({ baseline, current }) =>
    current.minified > baseline.minified || current.gzipped > baseline.gzipped,
);

console.log(
  `\nMarkup: ${markup.differences.length} differences in ${markup.icons} icons with ${markup.propCombinations} prop combinations each`,
);

if (difference) {
  console.log('First difference:', difference);
}

console.log('\nExports');
console.table(await perBuild((name) => ({ ...exports[name], other: exports[name].other.join() })));
console.log('Client modules');
console.table(await perBuild((name) => ({ files: clientModules[name].join(', ') })));
console.log('Bundle size without React, in bytes');
console.table(
  size.map(({ icons, baseline, current }) => ({
    icons,
    'baseline min': baseline.minified,
    'current min': current.minified,
    'baseline gzip': baseline.gzipped,
    'current gzip': current.gzipped,
  })),
);
console.log('Median time, in ms');
console.table([
  { measurement: `Run the modules of all ${names.length} icons`, ...evaluation },
  { measurement: 'Load the package in Node', ...nodeLoad },
  { measurement: 'Server render of 1000 icons', ...serverRender },
  ...render.flatMap(({ differentIcons, baseline, current }) =>
    (['firstRender', 'rerender'] as const).map((key) => ({
      measurement: `${key === 'rerender' ? 'Rerender' : 'First render'} of 1000 icons, ${differentIcons} different`,
      baseline: baseline[key],
      current: current[key],
    })),
  ),
]);

console.log('Median time with `renderShape` in the current build, 1000 different icons, in ms');
console.table([
  { measurement: 'Server render', ...shapesServerRender },
  ...(['firstRender', 'rerender'] as const).map((key) => ({
    measurement: key === 'rerender' ? 'Rerender' : 'First render',
    ...Object.fromEntries(Object.entries(shapes).map(([name, times]) => [name, times[key]])),
  })),
]);

if (largerBundles.length > 0) {
  console.log(
    `Larger than the baseline: bundles of ${largerBundles.map(({ icons }) => icons).join(', ')} icons`,
  );
}

if (args.output) {
  const reactPackage = path.join(import.meta.dirname, 'node_modules/react/package.json');
  const results = {
    commits: await perBuild((name) =>
      String(execFileSync('git', ['-C', directories[name], 'rev-parse', 'HEAD'])).trim(),
    ),
    environment: {
      node: process.version,
      chromium: chromiumVersion,
      react: JSON.parse(await readFile(reactPackage, 'utf8')).version,
      cpu: os.cpus()[0]?.model,
      cores: os.cpus().length,
    },
    markup: { ...markup, differences: markup.differences.length },
    exports,
    clientModules,
    size,
    milliseconds: { evaluation, nodeLoad, serverRender, render, shapesServerRender, shapes },
  };

  await writeFile(args.output, `${JSON.stringify(results, null, 2)}\n`);
}

process.exitCode = difference || largerBundles.length > 0 ? 1 : 0;
