import { describe, it, expect } from 'vitest';
import { render, cleanup } from '@solidjs/testing-library';
import { Edit2, Grid, Pen, Droplet } from '../src/lucide-solid';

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
});
