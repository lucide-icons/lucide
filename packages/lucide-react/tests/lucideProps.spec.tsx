import { render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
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
});
