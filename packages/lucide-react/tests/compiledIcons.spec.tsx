/// <reference types="vite/client" />
import { createRef, type ReactElement, type ReactNode } from 'react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Icon, setLucideProps } from '../src/lucide-react';
import type { LucideIcon, LucideIconData, LucideProps } from '../src/types';
import House, { __iconData as houseData, __iconNode as houseNode } from '../src/icons/house';

type IconModule = { default: LucideIcon; __iconData?: LucideIconData };

// Alias files only re-export the default, so they have no `__iconData`.
const iconModules = Object.entries(
  import.meta.glob<IconModule>('../src/icons/*.tsx', { eager: true }),
).filter(([, iconModule]) => iconModule.__iconData != null);

/** Renders the element on its own and returns its markup. */
const markup = (element: ReactElement) => {
  const { container, unmount } = render(element);
  const html = container.innerHTML;

  unmount();

  return html;
};

const propCases: Record<string, Omit<LucideProps, 'ref'> & { children?: ReactNode }> = {
  'no props': {},
  'size, color and strokeWidth': { size: 48, color: 'red', strokeWidth: 4 },
  'width and height': { width: 32, height: '2em', size: 48 },
  className: { className: 'my-icon lucide' },
  'accessibility props': { 'aria-label': 'Home', role: 'img' },
  nonScalingStroke: { nonScalingStroke: true },
  'other svg attributes': { fill: 'blue', strokeLinecap: 'square', id: 'icon', style: { top: 1 } },
  children: { children: <title>Home</title> },
  'several children': { children: [<title key="title">Home</title>, <desc key="desc">A</desc>] },
};

describe('Generated icon components', () => {
  afterEach(() => {
    setLucideProps({});
  });

  it('finds the generated icons', () => {
    expect(iconModules.length).toBeGreaterThan(1000);
  });

  it.each(Object.entries(propCases))('renders the same markup as Icon with %s', (_, props) => {
    expect(markup(<House {...props} />)).toBe(
      markup(
        <Icon
          icon={houseData}
          {...props}
        />,
      ),
    );
  });

  it('renders the same markup as Icon with global props', () => {
    setLucideProps({
      size: 32,
      color: 'red',
      strokeWidth: 1,
      className: 'global',
      nonScalingStroke: true,
    });

    expect(markup(<House className="own" />)).toBe(
      markup(
        <Icon
          icon={houseData}
          className="own"
        />,
      ),
    );
  });

  it('writes every icon with the elements of its icon node', () => {
    for (const [path, { default: Component, __iconData }] of iconModules) {
      for (const props of [{}, { nonScalingStroke: true }]) {
        expect(markup(<Component {...props} />), path).toBe(
          markup(
            <Icon
              icon={__iconData!}
              {...props}
            />,
          ),
        );
      }
    }
  });

  it('forwards the ref to the svg element', () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(<House ref={ref} />);

    expect(ref.current).toBe(container.firstElementChild);
  });

  it('sets the display name', () => {
    expect(House.displayName).toBe('House');
  });

  it('keeps exporting the icon data and the icon node', () => {
    expect(houseData).toMatchObject({ name: 'house', size: 24, aliases: ['home'] });
    expect(houseData.node).toBe(houseNode);
    expect(houseNode.length).toBeGreaterThan(0);
    expect(houseNode[0][1]).toHaveProperty('key');
  });
});
