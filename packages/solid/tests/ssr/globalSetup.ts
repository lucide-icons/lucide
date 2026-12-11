import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import solidPlugin from '@solidjs/vite-plugin';
import fs from 'node:fs/promises';
import type { TestProject } from 'vitest/node';
import { sampleIcons } from './cases';
import type { SsrCase } from './render';

declare module 'vitest' {
  export interface ProvidedContext {
    ssrCases: SsrCase[];
    ssrChildCases: SsrCase[];
    hydrationHtml: string;
    hydrationScript: string;
  }
}

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const iconsDirectory = path.resolve(packageRoot, '../../icons');

/**
 * The icon data the previous export template embedded in each icon module, without keys. The
 * SVGs are parsed here rather than with `build-icons`, so the reference doesn't share code with
 * the generator under test.
 */
async function getIconData() {
  return Object.fromEntries(
    await Promise.all(
      sampleIcons.map(async (name) => {
        const svg = await fs.readFile(path.join(iconsDirectory, `${name}.svg`), 'utf8');
        const body = svg.slice(
          svg.indexOf('>', svg.indexOf('<svg')) + 1,
          svg.lastIndexOf('</svg>'),
        );
        const node = [...body.matchAll(/<(\w+)((?:\s+[\w-]+="[^"]*")*)\s*\/>/g)].map(
          ([, tag, attributes]) => [
            tag,
            Object.fromEntries(
              [...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]),
            ),
          ],
        );
        const { default: metadata } = await import(path.join(iconsDirectory, `${name}.json`), {
          with: { type: 'json' },
        });
        const aliases = (metadata.aliases ?? []).map((alias: string | { name: string }) =>
          typeof alias === 'string' ? alias : alias.name,
        );

        return [name, { name, size: 24, node, ...(aliases.length > 0 && { aliases }) }];
      }),
    ),
  );
}

/**
 * Renders the SSR fixtures with Solid's server build. Test files run in jsdom with the client
 * build, so they can't render to a string themselves.
 */
export default async function setup(project: TestProject) {
  const server = await createServer({
    configFile: false,
    root: packageRoot,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    plugins: [solidPlugin({ ssr: true })],
  });

  try {
    const render = await server.ssrLoadModule('/tests/ssr/render.tsx');
    const iconData = await getIconData();
    project.provide('ssrCases', render.renderCases(iconData));
    project.provide('ssrChildCases', render.renderChildCases(iconData));
    project.provide('hydrationHtml', render.renderHydrationApp());
    project.provide('hydrationScript', render.renderHydrationScript());
  } finally {
    await server.close();
  }
}
