import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { Icon } from '../src/lucide-react';
import createIcon from '../src/createIcon';
import { airVent, coffee } from './testIconNodes';

const AirVent = createIcon('AirVent', 'lucide lucide-air-vent lucide-ac', airVent);

const airVentData = { name: 'air-vent', aliases: ['ac'], size: 24, node: airVent };

describe('createIcon', () => {
  it('sets the display name', () => {
    expect(AirVent.displayName).toBe('AirVent');
  });

  it.each([
    ['no props', {}],
    ['a size', { size: 48 }],
    ['a width and height', { size: 48, width: 10, height: '2em' }],
    ['a color', { color: 'red' }],
    ['an empty color', { color: '' }],
    ['a stroke', { color: 'red', stroke: 'blue', strokeWidth: '1.5' }],
    ['a non-scaling stroke', { nonScalingStroke: true }],
    ['class names', { className: ' own  own lucide ' }],
    ['an accessibility prop', { 'aria-label': 'Air vent' }],
    ['an explicit aria-hidden', { 'aria-hidden': false }],
    ['SVG attributes', { id: 'vent', viewBox: '0 0 12 12', fill: 'red', style: { top: 1 } }],
    ['children', { children: <title>Air vent</title> }],
    ['several children', { children: [<title key="t">Air vent</title>, <desc key="d">AC</desc>] }],
  ])('renders the same markup as Icon with %s', (_, props) => {
    const { container: icon } = render(<AirVent {...props} />);
    const { container: customIcon } = render(
      <Icon
        icon={airVentData}
        {...props}
      />,
    );

    expect(icon.innerHTML).toBe(customIcon.innerHTML);
  });

  it('uses the default color when the color is empty', () => {
    const { container } = render(<AirVent color="" />);

    expect(container.firstElementChild).toHaveAttribute('stroke', 'currentColor');
  });

  it('renders the shapes in source order, before the children', () => {
    const Coffee = createIcon('Coffee', 'lucide lucide-coffee', coffee);
    const { container } = render(
      <Coffee>
        <title>Coffee</title>
      </Coffee>,
    );

    const tags = Array.from(container.firstElementChild!.children, ({ tagName }) => tagName);

    expect(tags).toEqual(['path', 'path', 'line', 'line', 'line', 'title']);
  });

  it('forwards the ref and event handlers', () => {
    const ref = createRef<SVGSVGElement>();
    const onClick = vi.fn();

    render(
      <AirVent
        ref={ref}
        onClick={onClick}
      />,
    );
    fireEvent.click(ref.current!);

    expect(ref.current).toBeInstanceOf(SVGSVGElement);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('keeps the elements when it rerenders', () => {
    const { container, rerender } = render(<AirVent />);
    const elements = Array.from(container.querySelectorAll('*'));

    rerender(<AirVent size={48} />);

    expect(elements.every((element) => element.isConnected)).toBe(true);
  });
});
