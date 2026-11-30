import { describe, it, expect } from 'vitest';
import { render, cleanup } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import { Edit2, Grid, Pen, Droplet, House, LucideProvider } from '../src/lucide-solid';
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
});
