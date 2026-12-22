/// <reference types="vite/client" />
import { createRef } from 'react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseSync } from 'svgson';
import { describe, expect, it } from 'vitest';
import { Icon } from '../src/lucide-react';
import type { LucideIcon, LucideIconNode, LucideProps } from '../src/types';
import House from '../src/icons/house';

const iconsDirectory = path.resolve(process.cwd(), '../../icons');

const iconModules = import.meta.glob<{ default: LucideIcon }>('../src/icons/*.tsx', {
  eager: true,
});

const readJson = (name: string): { aliases?: (string | { name: string })[] } =>
  JSON.parse(readFileSync(path.join(iconsDirectory, `${name}.json`), 'utf8'));

/** The icon data of every SVG in `icons/`, read without the build. */
const sources = Object.keys(import.meta.glob('../../../icons/*.svg')).map((file) => {
  const name = path.basename(file, '.svg');
  const svg = parseSync(readFileSync(path.join(iconsDirectory, `${name}.svg`), 'utf8'));

  return {
    name,
    node: svg.children.map(({ name: tag, attributes }) => [tag, attributes]) as LucideIconNode[],
    aliases: readJson(name).aliases?.map((alias) =>
      typeof alias === 'string' ? alias : alias.name,
    ),
  };
});

describe('Generated icon components', () => {
  it('renders every icon like its source SVG', () => {
    expect(sources.length).toBeGreaterThan(1000);

    for (const icon of sources) {
      const Component = iconModules[`../src/icons/${icon.name}.tsx`].default;

      for (const props of [{}, { nonScalingStroke: true, className: 'own', size: 48 }]) {
        expect(renderToStaticMarkup(<Component {...props} />), icon.name).toBe(
          renderToStaticMarkup(
            <Icon
              icon={icon}
              {...props}
            />,
          ),
        );
      }
    }
  });

  it('only exports the component', () => {
    for (const [file, iconModule] of Object.entries(iconModules)) {
      expect(Object.keys(iconModule), file).toEqual(['default']);
    }
  });

  it.each<[string, LucideProps]>([
    ['width and height', { width: 32, height: '2em', size: 48 }],
    ['accessibility props', { 'aria-label': 'Home', role: 'img' }],
    ['other attributes', { fill: 'blue', strokeLinecap: 'square', id: 'icon', style: { top: 1 } }],
    ['a child', { children: <title>Home</title> }],
  ])('renders like Icon with %s', (_, { ref: _ref, ...props }) => {
    const icon = sources.find(({ name }) => name === 'house')!;

    expect(renderToStaticMarkup(<House {...props} />)).toBe(
      renderToStaticMarkup(
        <Icon
          icon={icon}
          {...props}
        />,
      ),
    );
  });

  it('forwards the ref to the svg element', () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(<House ref={ref} />);

    expect(ref.current).toBe(container.firstElementChild);
  });

  it('sets the display name', () => {
    expect(House.displayName).toBe('House');
  });
});
