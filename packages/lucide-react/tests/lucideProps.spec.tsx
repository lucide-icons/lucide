import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { House, Icon, setLucideProps } from '../src/lucide-react';
import { airVent } from './testIconNodes';

describe('Using setLucideProps', () => {
  afterEach(() => {
    setLucideProps({});
  });

  it('should render the icon with setLucideProps', () => {
    setLucideProps({ size: 48, color: 'red' });

    const { container } = render(<House />);

    expect(container.firstChild).toMatchSnapshot();
  });

  it('should render the icon with default props when no global props are set', () => {
    const { container } = render(<House />);

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('width', '24');
    expect(IconComponent).toHaveAttribute('height', '24');
    expect(IconComponent).toHaveAttribute('stroke', 'currentColor');
    expect(IconComponent).toHaveAttribute('stroke-width', '2');
  });

  it('should render the icon with setLucideProps and custom strokeWidth', () => {
    setLucideProps({ size: 48, color: 'red', strokeWidth: 4 });

    const { container } = render(<House />);

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('width', '48');
    expect(IconComponent).toHaveAttribute('height', '48');
    expect(IconComponent).toHaveAttribute('stroke', 'red');
    expect(IconComponent).toHaveAttribute('stroke-width', '4');
  });

  it('should render the icon with setLucideProps and custom nonScalingStroke', () => {
    setLucideProps({ size: 48, color: 'red', nonScalingStroke: true });

    const { container } = render(<House />);

    const IconComponent = container.firstElementChild;

    expect(IconComponent?.firstElementChild).toHaveAttribute('vector-effect', 'non-scaling-stroke');
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should override the global props when passing props to the icon', () => {
    setLucideProps({ size: 48, color: 'red', strokeWidth: 4, nonScalingStroke: true });

    const { container } = render(
      <House
        size={24}
        color="blue"
        strokeWidth={2}
        nonScalingStroke={false}
      />,
    );

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('width', '24');
    expect(IconComponent).toHaveAttribute('height', '24');
    expect(IconComponent).toHaveAttribute('stroke', 'blue');
    expect(IconComponent).toHaveAttribute('stroke-width', '2');
    expect(IconComponent?.firstElementChild).not.toHaveAttribute('vector-effect');
  });

  it('should merge className from the global props and the icon', () => {
    setLucideProps({ className: 'global-class' });

    const { container } = render(<House className="icon-class" />);

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute(
      'class',
      'lucide lucide-house lucide-home global-class icon-class',
    );
  });

  it('should replace the lucide class with defaultClass', () => {
    const { container } = render(
      <House
        defaultClass="icon"
        className="own"
      />,
    );

    expect(container.firstChild).toHaveAttribute('class', 'icon lucide-house lucide-home own');
    expect(container.firstChild).not.toHaveAttribute('defaultclass');
  });

  it('should use defaultClass from the global props unless the icon sets it', () => {
    setLucideProps({ defaultClass: 'global-icon' });

    const { container, rerender } = render(<House />);
    expect(container.firstChild).toHaveAttribute('class', 'global-icon lucide-house lucide-home');

    rerender(<House defaultClass="icon" />);
    expect(container.firstChild).toHaveAttribute('class', 'icon lucide-house lucide-home');
  });

  it('should leave out the lucide class when defaultClass is empty', () => {
    const { container, rerender } = render(<House defaultClass="" />);
    expect(container.firstChild).toHaveAttribute('class', 'lucide-house lucide-home');

    rerender(
      <Icon
        iconNode={airVent}
        defaultClass=""
      />,
    );
    expect(container.firstChild).not.toHaveAttribute('class');
  });

  it('should apply defaultClass to the Icon component', () => {
    const { container } = render(
      <Icon
        icon={{ name: 'air-vent', node: airVent }}
        defaultClass="icon"
      />,
    );

    expect(container.firstChild).toHaveAttribute('class', 'icon lucide-air-vent');
  });

  it('should apply the global props to the Icon component', () => {
    setLucideProps({ size: 48, color: 'red', nonScalingStroke: true });

    const { container } = render(<Icon iconNode={airVent} />);

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('width', '48');
    expect(IconComponent).toHaveAttribute('stroke', 'red');
    expect(IconComponent?.firstElementChild).toHaveAttribute('vector-effect', 'non-scaling-stroke');
  });

  it('should replace the previous global props on every call', () => {
    setLucideProps({ size: 48, color: 'red' });
    setLucideProps({ color: 'blue' });

    const { container } = render(<House />);

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('width', '24');
    expect(IconComponent).toHaveAttribute('stroke', 'blue');
  });

  it('should reset the global props with an empty object', () => {
    setLucideProps({ size: 48, color: 'red', className: 'global' });
    setLucideProps({});

    const { container } = render(<House />);

    expect(container.firstChild).toHaveAttribute('width', '24');
    expect(container.firstChild).toHaveAttribute('stroke', 'currentColor');
    expect(container.firstChild).not.toHaveClass('global');
  });

  it('should apply changes when an icon renders again', () => {
    const { container, rerender } = render(<House />);

    setLucideProps({ size: 48 });
    expect(container.firstChild).toHaveAttribute('width', '24');

    rerender(<House />);
    expect(container.firstChild).toHaveAttribute('width', '48');
  });

  it('should not list a class twice', () => {
    setLucideProps({ className: 'global lucide' });

    const { container } = render(<House className="global own" />);

    expect(container.firstChild).toHaveAttribute(
      'class',
      'lucide lucide-house lucide-home global own',
    );
  });

  it('should share the global props with another copy of the module', async () => {
    vi.resetModules();
    const copy = await import('../src/lucideProps');

    expect(copy.setLucideProps).not.toBe(setLucideProps);
    copy.setLucideProps({ size: 48 });

    const { container } = render(<House />);

    expect(container.firstChild).toHaveAttribute('width', '48');
  });

  it('should not take a renderShape callback', () => {
    // @ts-expect-error Callbacks are set per icon.
    setLucideProps({ renderShape: () => null });

    const { container } = render(<House />);

    expect(container.firstElementChild!.children.length).toBeGreaterThan(0);
  });
});
