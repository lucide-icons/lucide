import { describe, it, expect } from 'vitest';
import { render, cleanup } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Edit2, Grid, Pen, Droplet, House, Icon, LucideProvider } from '../src/lucide-solid';
import type { LucideIconNode } from '../src/types';
import { expectSameNodes } from './expectSameNodes';

describe('Using lucide icon components', () => {
  it('should render a component', () => {
    const { container } = render(() => <Grid />);

    expect(container.innerHTML).toMatchSnapshot();
  });

  it('should adjust the size, stroke color and stroke width', async () => {
    const testId = 'grid-icon';
    const { container, getByTestId } = render(() => (
      <Grid
        data-testid={testId}
        size={48}
        color="red"
        strokeWidth={4}
      />
    ));

    const { attributes } = (await getByTestId(testId)) as unknown as {
      attributes: Record<string, { value: string }>;
    };
    expect(attributes.stroke.value).toBe('red');
    expect(attributes.width.value).toBe('48');
    expect(attributes.height.value).toBe('48');
    expect(attributes['stroke-width'].value).toBe('4');
    expect(container.innerHTML).toMatchSnapshot();
  });

  it('should render the alias icon', () => {
    const testId = 'pen-icon';
    const { container } = render(() => (
      <Pen
        data-testid={testId}
        size={48}
        stroke="red"
        strokeWidth={4}
      />
    ));

    const PenIconRenderedHTML = container.innerHTML;

    cleanup();

    const { container: Edit2Container } = render(() => (
      <Edit2
        data-testid={testId}
        size={48}
        stroke="red"
        strokeWidth={4}
      />
    ));

    expect(PenIconRenderedHTML).toBe(Edit2Container.innerHTML);
  });

  it('should scale the strokeWidth when absoluteStrokeWidth is set', () => {
    const testId = 'grid-icon';
    const { container, getByTestId } = render(() => (
      <Grid
        data-testid={testId}
        size={48}
        color="red"
        absoluteStrokeWidth
      />
    ));

    const { attributes } = getByTestId(testId) as unknown as {
      attributes: Record<string, { value: string }>;
    };
    expect(attributes.stroke.value).toBe('red');
    expect(attributes.width.value).toBe('48');
    expect(attributes.height.value).toBe('48');
    expect(attributes['stroke-width'].value).toBe('1');

    expect(container.innerHTML).toMatchSnapshot();
  });

  it('should add all classes to the element', () => {
    const testClass = 'my-class';
    const { container } = render(() => <Droplet class={testClass} />);

    expect(container.firstChild).toHaveClass(testClass);
    expect(container.firstChild).toHaveClass('lucide');
    expect(container.firstChild).toHaveClass('lucide-droplet');
  });

  it('should add classes from a class object', () => {
    const { container } = render(() => <Droplet class={{ 'rotate-180': true, hidden: false }} />);

    expect(container.firstChild).toHaveClass('rotate-180');
    expect(container.firstChild).not.toHaveClass('hidden');
    expect(container.firstChild).toHaveClass('lucide');
    expect(container.firstChild).toHaveClass('lucide-droplet');
  });

  it('should follow Solid class rules for arrays and objects', () => {
    const inherited = Object.assign(Object.create({ inherited: true }), { own: true });
    const { container } = render(() => (
      <>
        <Droplet class={['foo', { foo: false }, 'bar']} />
        <Droplet class={['foo', NaN]} />
        <Droplet class={inherited} />
      </>
    ));
    const [overridden, nan, own] = container.children;

    expect(overridden).toHaveClass('bar');
    expect(overridden).not.toHaveClass('foo');
    expect(nan).toHaveClass('foo');
    expect(nan).not.toHaveClass('NaN');
    expect(own).toHaveClass('own');
    expect(own).not.toHaveClass('inherited');
  });

  it('should render child elements inside icon components', () => {
    const { container } = render(() => (
      <Droplet
        role="img"
        aria-labelledby="droplet-title"
      >
        <title id="droplet-title">Water droplet</title>
      </Droplet>
    ));

    expect(container.firstChild).not.toHaveAttribute('aria-hidden');
    expect(container.firstChild).toHaveAttribute('aria-labelledby', 'droplet-title');
    expect(container.querySelector('title#droplet-title')).toHaveTextContent('Water droplet');
  });

  it('should update the attributes when reactive props change', () => {
    const [size, setSize] = createSignal(24);
    const [color, setColor] = createSignal<string>();
    const [className, setClassName] = createSignal('first');
    const [label, setLabel] = createSignal<string>();
    const { container } = render(() => (
      <House
        size={size()}
        color={color()}
        class={className()}
        aria-label={label()}
      />
    ));
    const svg = container.firstElementChild!;
    const paths = [...svg.children];

    expect(svg).toHaveAttribute('width', '24');
    expect(svg).toHaveAttribute('stroke', 'currentColor');
    expect(svg).toHaveClass('lucide', 'lucide-house', 'lucide-home', 'first');
    expect(svg).toHaveAttribute('aria-hidden', 'true');

    setSize(48);
    setColor('red');
    setClassName('second');
    setLabel('Home');
    flush();

    expect(container.firstElementChild).toBe(svg);
    expectSameNodes(svg.children, paths);
    expect(svg).toHaveAttribute('width', '48');
    expect(svg).toHaveAttribute('height', '48');
    expect(svg).toHaveAttribute('stroke', 'red');
    expect(svg).toHaveClass('second');
    expect(svg).not.toHaveClass('first');
    expect(svg).toHaveAttribute('aria-label', 'Home');
    expect(svg).not.toHaveAttribute('aria-hidden');
  });

  it('should add vector-effect to every child when nonScalingStroke is set', () => {
    const [nonScalingStroke, setNonScalingStroke] = createSignal(false);
    const { container } = render(() => (
      <LucideProvider nonScalingStroke={nonScalingStroke()}>
        <Grid />
      </LucideProvider>
    ));
    const children = [...container.firstElementChild!.children];

    expect(children.length).toBeGreaterThan(1);
    for (const child of children) expect(child).not.toHaveAttribute('vector-effect');

    setNonScalingStroke(true);
    flush();

    for (const child of children) {
      expect(child).toHaveAttribute('vector-effect', 'non-scaling-stroke');
    }
  });

  describe('with children', () => {
    // The icon node `Icon` gets, read from a generated icon rendered without children.
    const houseNode = () =>
      [...render(() => <House />).container.firstElementChild!.children].map(
        (child) =>
          [
            child.localName,
            Object.fromEntries([...child.attributes].map(({ name, value }) => [name, value])),
          ] as LucideIconNode,
      );

    const renderBoth = (children: () => JSX.Element) => {
      const iconNode = houseNode();
      const compiled = render(() => <House>{children()}</House>).container.firstElementChild!;
      const reference = render(() => <Icon iconNode={iconNode}>{children()}</Icon>).container
        .firstElementChild!;
      return { compiled, reference };
    };

    it.each<[string, () => JSX.Element]>([
      ['a title', () => <title>Home</title>],
      [
        'several elements',
        () => (
          <>
            <title>Home</title>
            <desc>A house</desc>
            <circle
              cx="12"
              cy="12"
              r="2"
            />
          </>
        ),
      ],
      ['text', () => 'Home'],
      ['false', () => false],
      ['undefined', () => undefined],
    ])('should render %s like Icon', (_, children) => {
      const { compiled, reference } = renderBoth(children);

      expect(compiled.innerHTML).toBe(reference.innerHTML);
      expect(compiled.childNodes).toHaveLength(reference.childNodes.length);
      expect(compiled.getAttribute('aria-hidden')).toBe(reference.getAttribute('aria-hidden'));
    });

    it('should render children after the icon elements, in order', () => {
      const { container } = render(() => (
        <House>
          <title>Home</title>
          <desc>A house</desc>
        </House>
      ));
      const tags = [...container.firstElementChild!.children].map((child) => child.localName);

      expect(tags).toEqual(['path', 'path', 'title', 'desc']);
    });

    it.each<[string, () => JSX.Element]>([
      ['as a prop', () => <House children={<title>Home</title>} />],
      [
        'through spread props',
        () => {
          const [props] = createSignal({ children: <title>Home</title> });
          return (
            <House
              class="spread"
              {...props()}
            />
          );
        },
      ],
    ])('should render children passed %s', (_, renderIcon) => {
      const { container } = render(renderIcon);

      expect(container.querySelector('svg > title')).toHaveTextContent('Home');
      expect(container.firstElementChild!.lastElementChild!.localName).toBe('title');
    });

    it('should add only the icon elements when there are no children', () => {
      const { container } = render(() => <House />);

      // No placeholder text node or marker for an empty children slot.
      expect([...container.firstElementChild!.childNodes].map((node) => node.nodeName)).toEqual([
        'path',
        'path',
      ]);
    });

    it('should update reactive children and keep the icon elements', () => {
      const [title, setTitle] = createSignal<string>();
      const [label, setLabel] = createSignal('first');
      const { container } = render(() => (
        <House
          role="img"
          aria-labelledby="house-title"
        >
          {title() && <title id="house-title">{title()}</title>}
          <desc>{label()}</desc>
        </House>
      ));
      const svg = container.firstElementChild!;
      const paths = [...svg.querySelectorAll('path')];

      expect(svg.querySelector('title')).toBeNull();
      expect(svg.querySelector('desc')).toHaveTextContent('first');

      setTitle('Home');
      setLabel('second');
      flush();

      expect(container.firstElementChild).toBe(svg);
      expectSameNodes(svg.querySelectorAll('path'), paths);
      expect([...svg.children].map((child) => child.localName)).toEqual([
        'path',
        'path',
        'title',
        'desc',
      ]);
      expect(svg.querySelector('title#house-title')).toHaveTextContent('Home');
      expect(svg.querySelector('desc')).toHaveTextContent('second');

      setTitle(undefined);
      flush();

      expect(svg.querySelector('title')).toBeNull();
      expectSameNodes(svg.querySelectorAll('path'), paths);
    });

    it('should keep the icon elements when a reactive children prop changes', () => {
      const [label, setLabel] = createSignal('first');
      // Unlike JSX children, a prop expression isn't wrapped in a memo, so the whole list
      // re-renders when it changes.
      const { container } = render(() => <House children={label()} />);
      const svg = container.firstElementChild!;
      const paths = [...svg.querySelectorAll('path')];

      expect(svg.lastChild!.nodeValue).toBe('first');

      setLabel('second');
      flush();

      expect(svg.lastChild!.nodeValue).toBe('second');
      expectSameNodes(svg.querySelectorAll('path'), paths);
    });

    it('should keep vector-effect on the icon elements only', () => {
      const [nonScalingStroke, setNonScalingStroke] = createSignal(false);
      const { container } = render(() => (
        <House nonScalingStroke={nonScalingStroke()}>
          <circle
            cx="12"
            cy="12"
            r="2"
          />
        </House>
      ));
      const svg = container.firstElementChild!;

      setNonScalingStroke(true);
      flush();

      for (const path of svg.querySelectorAll('path')) {
        expect(path).toHaveAttribute('vector-effect', 'non-scaling-stroke');
      }
      expect(svg.querySelector('circle')).not.toHaveAttribute('vector-effect');
    });
  });
});
