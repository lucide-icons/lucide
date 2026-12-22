import { createRef, type ReactElement } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as React from 'react';
import {
  Camera,
  Icon,
  setLucideProps,
  type LucideIconNode,
  type LucideShape,
  type LucideShapeRenderer,
} from '../src/lucide-react';
import renderShapes from '../src/renderShapes';

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();

  return { ...react, createElement: vi.fn(react.createElement) };
});

const createElement = vi.mocked(React.createElement);

/** How often Lucide created an original shape, and a fragment to hold a replacement. */
const countCreated = () => {
  const types = createElement.mock.calls.map(([type]) => type as unknown);

  return {
    shapes: types.filter((type) => typeof type === 'string' && type !== 'svg').length,
    fragments: types.filter((type) => type === React.Fragment).length,
  };
};

const collectShapes = (element: (renderShape: LucideShapeRenderer) => ReactElement) => {
  const shapes: LucideShape[] = [];

  render(
    element((shape) => {
      shapes.push(shape);
      return undefined;
    }),
  );

  return shapes;
};

const original = renderToStaticMarkup(<Camera />);

beforeEach(() => {
  createElement.mockClear();
});

afterEach(() => {
  setLucideProps({});
});

describe('renderShape results', () => {
  it('renders the original shapes without a callback', () => {
    const { container } = render(<Camera />);

    expect(container.innerHTML).toBe(original);
    expect(countCreated()).toEqual({ shapes: 2, fragments: 0 });
  });

  it('keeps the original shape for undefined', () => {
    const { container } = render(<Camera renderShape={() => undefined} />);

    expect(container.innerHTML).toBe(original);
    expect(countCreated()).toEqual({ shapes: 2, fragments: 0 });
  });

  it('hides the shape for null, without creating it', () => {
    const { container } = render(
      <Camera renderShape={({ tag }) => (tag === 'path' ? null : undefined)} />,
    );

    expect(container.querySelector('path')).toBeNull();
    expect(container.querySelector('circle')).not.toBeNull();
    expect(countCreated()).toEqual({ shapes: 1, fragments: 0 });
  });

  it('replaces the shape in its own position, without creating the original', () => {
    const { container } = render(
      <Camera
        renderShape={({ tag, props }) =>
          tag === 'path' ? (
            <path
              {...props}
              data-replaced
            />
          ) : undefined
        }
      />,
    );

    const [first, second] = Array.from(container.firstElementChild!.children);

    expect(first).toHaveAttribute('data-replaced');
    expect(first).toHaveAttribute('d');
    expect(second.tagName).toBe('circle');
    expect(countCreated()).toEqual({ shapes: 1, fragments: 1 });
  });

  it('wraps the original shape', () => {
    const { container } = render(<Camera renderShape={(shape) => <g>{shape.element}</g>} />);

    expect(container.querySelectorAll('svg > g > *')).toHaveLength(2);
    expect(container.innerHTML.replace(/<\/?g>/g, '')).toBe(original);
    expect(countCreated()).toEqual({ shapes: 2, fragments: 2 });
  });

  it('creates the original once when it is read, returned or falls back', () => {
    render(
      <Camera
        renderShape={(shape) => {
          expect(shape.element).toBe(shape.element);
          return shape.tag === 'path' ? undefined : shape.element;
        }}
      />,
    );

    expect(countCreated().shapes).toBe(2);
  });

  it('creates new elements and attributes on every render', () => {
    const elements: ReactElement[] = [];
    const props: unknown[] = [];
    const renderShape: LucideShapeRenderer = (shape) => {
      elements.push(shape.element);
      props.push(shape.props);
      return undefined;
    };

    const { container, rerender } = render(<Camera renderShape={renderShape} />);
    rerender(
      <Camera
        renderShape={renderShape}
        nonScalingStroke
      />,
    );

    expect(elements).toHaveLength(4);
    expect(new Set(elements).size).toBe(4);
    expect(new Set(props).size).toBe(4);
    expect(container.querySelector('path')).toHaveAttribute('vector-effect', 'non-scaling-stroke');
  });

  it('does not let a callback change the shared shapes', () => {
    render(
      <Camera
        renderShape={(shape) => {
          (shape.props as { fill?: string }).fill = 'red';
          return undefined;
        }}
      />,
    );

    expect(renderToStaticMarkup(<Camera />)).toBe(original);
  });
});

describe('The shape passed to renderShape', () => {
  it('has the tag, source index and React attributes', () => {
    const shapes = collectShapes((renderShape) => <Camera renderShape={renderShape} />);

    expect(shapes.map(({ tag, index }) => [tag, index])).toEqual([
      ['path', 0],
      ['circle', 1],
    ]);
    expect(shapes[1].props).toStrictEqual({ cx: '12', cy: '13', r: '3' });
  });

  it('includes the resolved vectorEffect', () => {
    setLucideProps({ nonScalingStroke: true });

    const fromDefaults = collectShapes((renderShape) => <Camera renderShape={renderShape} />);
    const overridden = collectShapes((renderShape) => (
      <Camera
        renderShape={renderShape}
        nonScalingStroke={false}
      />
    ));

    expect(fromDefaults[1].props.vectorEffect).toBe('non-scaling-stroke');
    expect(overridden[1].props).not.toHaveProperty('vectorEffect');
  });

  it('keeps the index when another shape is hidden', () => {
    const indices: number[] = [];

    render(
      <Camera
        renderShape={({ index }) => {
          indices.push(index);
          return index === 0 ? null : undefined;
        }}
      />,
    );

    expect(indices).toEqual([0, 1]);
  });

  it('leaves root props, events and children out', () => {
    const onClick = vi.fn();
    const ref = createRef<SVGSVGElement>();
    const renderShape = vi.fn<LucideShapeRenderer>(() => undefined);
    const { container } = render(
      <Camera
        ref={ref}
        onClick={onClick}
        style={{ top: 1 }}
        aria-label="Take a photo"
        renderShape={renderShape}
      >
        <title>Camera</title>
      </Camera>,
    );

    fireEvent.click(container.firstElementChild!);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(ref.current).toBe(container.firstElementChild);
    expect(renderShape).toHaveBeenCalledTimes(2);
    expect(container.querySelector('svg > title:last-child')).toHaveTextContent('Camera');
    expect(container.firstElementChild!.getAttributeNames()).not.toContain('rendershape');
    renderShape.mock.calls.forEach(([{ props }]) => {
      expect(Object.keys(props)).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/^(key|style|on[A-Z].*)$/)]),
      );
    });
  });
});

describe('renderShape with custom icon data', () => {
  const node = [
    ['path', { d: 'M1 1h2', key: 'line', 'stroke-width': 3, class: 'thin', 'data-part': 'a' }],
    ['circle', { cx: 12, cy: 12, r: 2 }],
  ] as LucideIconNode[];

  it.each([
    [
      'icon',
      (props: object) => (
        <Icon
          icon={{ name: 'custom', node }}
          {...props}
        />
      ),
    ],
    [
      'iconNode',
      (props: object) => (
        <Icon
          iconNode={node}
          {...props}
        />
      ),
    ],
  ])('converts attributes to React names for %s', (_, element) => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const [path] = collectShapes((renderShape) => element({ renderShape }));
    const { container } = render(element({}));

    expect(path.props).toStrictEqual({
      d: 'M1 1h2',
      strokeWidth: 3,
      className: 'thin',
      'data-part': 'a',
    });
    expect(container.querySelector('path')!.outerHTML).toBe(
      '<path d="M1 1h2" stroke-width="3" class="thin" data-part="a"></path>',
    );
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('uses the keys of the nodes, and the source index without one', () => {
    const keysOf = (renderShape?: LucideShapeRenderer) =>
      renderShapes(node, undefined, renderShape).map((element) => element?.key ?? null);

    expect(keysOf()).toEqual(['line', '1']);
    expect(keysOf(() => undefined)).toEqual(['line', '1']);
    expect(keysOf(() => <g />)).toEqual(['line', '1']);
  });

  it('keeps the state of a replacement when the shapes are reordered', () => {
    const renderShape: LucideShapeRenderer = ({ tag, props }) =>
      tag === 'path' ? <path {...props} /> : undefined;
    const keyed = [node[0], ['circle', { cx: 12, cy: 12, r: 2, key: 'dot' }]] as LucideIconNode[];
    const { container, rerender } = render(
      <Icon
        iconNode={keyed}
        renderShape={renderShape}
      />,
    );
    const path = container.querySelector('path');

    rerender(
      <Icon
        iconNode={[...keyed].reverse()}
        renderShape={renderShape}
      />,
    );

    expect(container.querySelector('path')).toBe(path);
    expect(container.firstElementChild!.lastElementChild).toBe(path);
  });
});

describe('renderShape types', () => {
  it('narrows the props with the tag', () => {
    const renderShape: LucideShapeRenderer = ({ tag, props }) => {
      if (tag === 'circle') {
        // @ts-expect-error A circle has no path data.
        void props.d;
        return <circle {...props} />;
      }

      // @ts-expect-error The tag could be any other shape.
      void props.r;
      return undefined;
    };

    expect(renderToStaticMarkup(<Camera renderShape={renderShape} />)).toBe(original);
  });

  it('only accepts an element, null or undefined', () => {
    // @ts-expect-error A string is not a result.
    const renderShape: LucideShapeRenderer = () => 'text';

    expect(renderShape).toBeTypeOf('function');
  });
});
