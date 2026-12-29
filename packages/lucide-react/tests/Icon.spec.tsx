import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';

import { airVent } from './testIconNodes';
import { Icon } from '../src/lucide-react';

describe('Using Icon Component', () => {
  it('should render icon based on a iconNode', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        size={48}
        stroke="red"
        absoluteStrokeWidth
      />,
    );

    expect(container.firstChild).toBeDefined();
  });

  it('should render icon and match snapshot', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        size={48}
        stroke="red"
        absoluteStrokeWidth
      />,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('should keep the default fill and stroke when they are passed as undefined', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        fill={undefined}
        stroke={undefined}
      />,
    );

    expect(container.firstChild).toHaveAttribute('fill', 'none');
    expect(container.firstChild).toHaveAttribute('stroke', 'currentColor');
  });
});

describe('Icon Component Accessibility', () => {
  it('should have aria-hidden prop when no aria prop is present', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        size={48}
        stroke="red"
        absoluteStrokeWidth
      />,
    );

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('should not have aria-hidden prop when aria prop is present', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        size={48}
        stroke="red"
        absoluteStrokeWidth
        aria-label="Air conditioning"
      />,
    );

    expect(container.firstChild).not.toHaveAttribute('aria-hidden');
  });

  it('should not have aria-hidden prop when title prop is present', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        size={48}
        stroke="red"
        absoluteStrokeWidth
        // @ts-expect-error
        title="Air conditioning"
      />,
    );

    expect(container.firstChild).not.toHaveAttribute('aria-hidden');
  });

  it('should render a labelled title child and not have aria-hidden prop', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        size={48}
        stroke="red"
        absoluteStrokeWidth
        role="img"
        aria-labelledby="warn-title"
      >
        <title id="warn-title">Warning: Action cannot be undone</title>
      </Icon>,
    );

    expect(container.firstChild).not.toHaveAttribute('aria-hidden');
    expect(container.firstChild).toHaveAttribute('role', 'img');
    expect(container.firstChild).toHaveAttribute('aria-labelledby', 'warn-title');
    expect(container.querySelector('title#warn-title')).toHaveTextContent(
      'Warning: Action cannot be undone',
    );
  });

  it('should keep aria-hidden prop when there are only children', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        size={48}
        stroke="red"
        absoluteStrokeWidth
      >
        <title>Some title</title>
      </Icon>,
    );

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('should never override aria-hidden prop', async () => {
    const { container } = render(
      <Icon
        iconNode={airVent}
        size={48}
        stroke="red"
        absoluteStrokeWidth
        aria-hidden={false}
      />,
    );

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'false');
  });
});
