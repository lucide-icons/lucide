import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { House, Icon, LucideProvider } from '../src/lucide-react';
import { setLucideProps } from '../src/config';
import createIcon from '../src/createIcon';
import { airVent } from './testIconNodes';

const AirVent = createIcon('AirVent', 'lucide lucide-air-vent', airVent);

const renderSvg = (element: React.ReactElement) =>
  render(element).container.firstElementChild as SVGSVGElement;

describe('setLucideProps', () => {
  // The configuration is global, so it would leak into the next test.
  afterEach(() => {
    setLucideProps({});
  });

  it.each([
    ['generated icons', <AirVent />],
    ['icons by name', <House />],
    ['custom icons', <Icon iconNode={airVent} />],
  ])('sets the default props of %s', (_, element) => {
    setLucideProps({
      size: 48,
      color: 'red',
      strokeWidth: 4,
      nonScalingStroke: true,
      className: 'app-icon',
    });

    const svg = renderSvg(element);

    expect(svg).toHaveAttribute('width', '48');
    expect(svg).toHaveAttribute('height', '48');
    expect(svg).toHaveAttribute('stroke', 'red');
    expect(svg).toHaveAttribute('stroke-width', '4');
    expect(svg).toHaveClass('lucide', 'app-icon');
    expect(svg.firstElementChild).toHaveAttribute('vector-effect', 'non-scaling-stroke');
  });

  it('gives precedence to the props of an icon', () => {
    setLucideProps({ size: 48, color: 'red', strokeWidth: 4, nonScalingStroke: true });

    const svg = renderSvg(
      <AirVent
        size={16}
        color="blue"
        strokeWidth={1}
        nonScalingStroke={false}
      />,
    );

    expect(svg).toHaveAttribute('width', '16');
    expect(svg).toHaveAttribute('stroke', 'blue');
    expect(svg).toHaveAttribute('stroke-width', '1');
    expect(svg.firstElementChild).not.toHaveAttribute('vector-effect');
  });

  it('merges and deduplicates class names', () => {
    setLucideProps({ className: 'app-icon shared' });

    expect(renderSvg(<AirVent className="shared own" />)).toHaveAttribute(
      'class',
      'lucide lucide-air-vent app-icon shared own',
    );
  });

  it('replaces the previous configuration', () => {
    setLucideProps({ size: 48, color: 'red' });
    setLucideProps({ color: 'blue' });

    const svg = renderSvg(<AirVent />);

    expect(svg).toHaveAttribute('width', '24');
    expect(svg).toHaveAttribute('stroke', 'blue');
  });

  it('restores the built-in defaults when it is called without props', () => {
    const defaultMarkup = renderSvg(<AirVent />).outerHTML;

    setLucideProps({ size: 48, color: 'red', className: 'app-icon' });
    setLucideProps({});

    expect(renderSvg(<AirVent />).outerHTML).toBe(defaultMarkup);
  });

  it('is not affected by changes to the object that was passed', () => {
    const config = { size: 48 };

    setLucideProps(config);
    config.size = 12;

    expect(renderSvg(<AirVent />)).toHaveAttribute('width', '48');
  });

  it('is shared by separate copies of the module, such as the ESM and CommonJS builds', async () => {
    vi.resetModules();
    const otherBuild = await import('../src/config');

    expect(otherBuild.setLucideProps).not.toBe(setLucideProps);
    otherBuild.setLucideProps({ size: 48 });

    expect(renderSvg(<AirVent />)).toHaveAttribute('width', '48');
  });

  it('gives precedence to LucideProvider', () => {
    setLucideProps({ size: 48, color: 'red', className: 'app-icon' });

    const svg = renderSvg(
      <LucideProvider
        size={16}
        className="provider-icon"
      >
        <House />
      </LucideProvider>,
    );

    expect(svg).toHaveAttribute('width', '16');
    expect(svg).toHaveAttribute('stroke', 'red');
    expect(svg).toHaveClass('app-icon', 'provider-icon');
  });
});
