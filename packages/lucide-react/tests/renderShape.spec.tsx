import { createElement, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { House, Icon, type LucideShape, type LucideShapeProps } from '../src/lucide-react';
import type { LucideIconNode, LucideShapeRenderer } from '../src/types';
import createIcon from '../src/createIcon';
import { coffee } from './testIconNodes';

// Counts the elements that the package creates. JSX in this file uses the JSX runtime instead.
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();

  return { ...react, createElement: vi.fn(react.createElement) };
});

const createdTags = () => vi.mocked(createElement).mock.calls.map(([type]) => type as unknown);

const Coffee = createIcon('Coffee', 'lucide lucide-coffee', coffee);

const markup = (element: ReactElement) => render(element).container.innerHTML;

const collectShapes = (element: (renderShape: LucideShapeRenderer) => ReactElement) => {
  const shapes: LucideShape[] = [];

  render(
    element((shape) => {
      shapes.push(shape);
      return null;
    }),
  );

  return shapes;
};

describe('renderShape', () => {
  const consoleError = vi.spyOn(console, 'error');

  beforeEach(() => {
    vi.mocked(createElement).mockClear();
    consoleError.mockClear();
  });

  // React reports missing keys and invalid attributes as errors.
  afterEach(() => {
    expect(consoleError).not.toHaveBeenCalled();
  });

  describe('results', () => {
    it('keeps the original shapes when it returns undefined', () => {
      expect(markup(<Coffee renderShape={() => undefined} />)).toBe(markup(<Coffee />));
    });

    it('hides the shapes when it returns null', () => {
      const { container } = render(<Coffee renderShape={() => null} />);

      expect(container.firstElementChild).toBeEmptyDOMElement();
    });

    it('replaces a shape, without adding an element around it', () => {
      const { container } = render(
        <Coffee
          renderShape={({ tag, props, index }) =>
            tag === 'line' ? (
              <line
                {...props}
                data-index={index}
              />
            ) : undefined
          }
        />,
      );

      const lines = container.querySelectorAll('svg > line');

      expect(Array.from(lines, (line) => line.getAttribute('data-index'))).toEqual(['2', '3', '4']);
      expect(lines[0]).toHaveAttribute('x1', '6');
      expect(container.querySelectorAll('svg > path')).toHaveLength(2);
    });

    it('wraps a shape', () => {
      const { container } = render(
        <Coffee renderShape={({ index, element }) => (index === 0 ? <g>{element}</g> : element)} />,
      );

      expect(container.querySelectorAll('svg > g > path')).toHaveLength(1);
      expect(container.querySelectorAll('svg > path')).toHaveLength(1);
    });
  });

  describe('shape', () => {
    it('describes each shape in source order', () => {
      const shapes = collectShapes((renderShape) => <Coffee renderShape={renderShape} />);

      expect(shapes.map(({ tag, index }) => [tag, index])).toEqual([
        ['path', 0],
        ['path', 1],
        ['line', 2],
        ['line', 3],
        ['line', 4],
      ]);
      expect(shapes[2].props).toEqual({ x1: '6', x2: '6', y1: '2', y2: '4' });
    });

    it('includes the vector effect of a non-scaling stroke', () => {
      const [shape] = collectShapes((renderShape) => (
        <Coffee
          nonScalingStroke
          renderShape={renderShape}
        />
      ));

      expect(shape.props.vectorEffect).toBe('non-scaling-stroke');
      expect(shape.element.props).toHaveProperty('vectorEffect', 'non-scaling-stroke');
    });

    it('returns the same element each time it is read', () => {
      const [shape] = collectShapes((renderShape) => <Coffee renderShape={renderShape} />);

      expect(shape.element).toBe(shape.element);
    });

    it('creates new shapes when the props change', () => {
      const shapes: LucideShape[] = [];
      const renderShape: LucideShapeRenderer = (shape) => {
        shapes.push(shape);
        return shape.element;
      };
      const { rerender } = render(<Coffee renderShape={renderShape} />);
      const elements = shapes.splice(0).map(({ element }) => element);

      rerender(
        <Coffee
          nonScalingStroke
          renderShape={renderShape}
        />,
      );

      expect(shapes[0].element).not.toBe(elements[0]);
      expect(shapes[0].element.props).toHaveProperty('vectorEffect', 'non-scaling-stroke');
      expect(elements[0].props).not.toHaveProperty('vectorEffect');
    });

    it('does not change the shared geometry', () => {
      const geometry = structuredClone(coffee);

      render(
        <Coffee
          nonScalingStroke
          renderShape={({ element }) => element}
        />,
      );

      expect(coffee).toEqual(geometry);
    });

    it('has types that narrow by tag and leave out event handlers', () => {
      expectTypeOf<Extract<LucideShape, { tag: 'circle' }>['props']>().toEqualTypeOf<
        LucideShapeProps<'circle'>
      >();
      expectTypeOf<LucideShapeProps<'path'>>().toHaveProperty('d');
      expectTypeOf<LucideShapeProps<'path'>>().not.toHaveProperty('cx');
      // `onAnimationStart` has a different type in Motion, which would reject the props.
      expectTypeOf<LucideShapeProps>().not.toHaveProperty('onAnimationStart');
      expectTypeOf<LucideShapeProps>().not.toHaveProperty('ref');
    });
  });

  describe('original elements', () => {
    const countShapes = (renderShape?: LucideShapeRenderer) => {
      vi.mocked(createElement).mockClear();
      render(<Coffee renderShape={renderShape} />);

      return createdTags().filter((type) => type === 'path' || type === 'line').length;
    };

    it.each<[string, number, LucideShapeRenderer | undefined]>([
      ['once without a callback', 5, undefined],
      ['once when the shapes are kept', 5, () => undefined],
      ['once when they are read and then kept', 5, ({ element }) => void element],
      ['once when they are read and returned', 5, ({ element }) => element],
      ['never when the shapes are hidden', 0, () => null],
      ['never when the shapes are replaced', 0, () => <g />],
    ])('are created %s', (_, count, renderShape) => {
      expect(countShapes(renderShape)).toBe(count);
    });
  });

  describe('custom icons', () => {
    const nested: LucideIconNode[] = [
      ['g', { id: 'group', key: 'g' }, [['path', { d: 'M1 1h2', key: 'a' }]]],
      ['path', { d: 'M2 2h2', key: 'b' }],
    ];

    it('works for icons by name and for both custom icon formats', () => {
      const hide = () => null;

      expect(render(<House renderShape={hide} />).container.firstChild).toBeEmptyDOMElement();
      expect(
        render(
          <Icon
            iconNode={coffee}
            renderShape={hide}
          />,
        ).container.firstChild,
      ).toBeEmptyDOMElement();
      expect(
        render(
          <Icon
            icon={{ name: 'coffee', node: coffee }}
            renderShape={hide}
          />,
        ).container.firstChild,
      ).toBeEmptyDOMElement();
    });

    it('keeps the key of a node out of the props', () => {
      const [shape] = collectShapes((renderShape) => (
        <Icon
          iconNode={coffee}
          renderShape={renderShape}
        />
      ));

      expect(shape.props).not.toHaveProperty('key');
      expect(shape.element.key).toBe(coffee[0][1].key);
    });

    it('uses the position of a node when it has no key', () => {
      const [first, second] = collectShapes((renderShape) => (
        <Icon
          iconNode={[
            ['path', { d: 'M1 1h2' }],
            ['path', { d: 'M2 2h2' }],
          ]}
          renderShape={renderShape}
        />
      ));

      expect([first.element.key, second.element.key]).toEqual(['0', '1']);
    });

    it('renders nested nodes', () => {
      const { container } = render(
        <Icon
          iconNode={nested}
          nonScalingStroke
        />,
      );

      expect(container.querySelector('#group > path')).toHaveAttribute('d', 'M1 1h2');
      expect(container.querySelector('#group > path')).toHaveAttribute(
        'vector-effect',
        'non-scaling-stroke',
      );
    });

    it('only passes top-level shapes to the callback, and keeps other elements', () => {
      const renderShape = vi.fn(() => null);
      const { container } = render(
        <Icon
          iconNode={nested}
          renderShape={renderShape}
        />,
      );

      expect(renderShape).toHaveBeenCalledOnce();
      expect(renderShape).toHaveBeenCalledWith(expect.objectContaining({ tag: 'path', index: 1 }));
      expect(container.querySelectorAll('path')).toHaveLength(1);
      expect(container.querySelector('#group > path')).toBeInTheDocument();
    });

    it('does not pass the children of the icon to the callback', () => {
      const { container } = render(
        <Coffee renderShape={() => null}>
          <path id="child" />
        </Coffee>,
      );

      expect(container.querySelector('#child')).toBeInTheDocument();
    });
  });
});
