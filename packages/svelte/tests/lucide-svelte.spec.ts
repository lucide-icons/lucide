import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/svelte';
import { House, Smile, Pen, Edit2 } from '../src/lucide-svelte.js';
import { __iconData, __iconNode } from '../src/icons/face-slightly-smiling.svelte';
import TestSlots from './TestSlots.svelte';
import TestSlotsTitle from './TestSlotsTitle.svelte';
import ContextWrapper from './ContextWrapper.svelte';
import DefaultClassWrapper from './DefaultClassWrapper.svelte';

describe('Using lucide icon components', () => {
  afterEach(() => cleanup());
  it('should render an component', () => {
    const { container } = render(Smile);
    expect(container).toMatchSnapshot();
  });

  it('should adjust the size, stroke color and stroke width', () => {
    const { container } = render(Smile, {
      size: 48,
      color: 'red',
      strokeWidth: 4,
    });

    expect(container).toMatchSnapshot();
  });

  it('should add a class to the element', () => {
    const testClass = 'my-icon';
    const { container } = render(Smile, {
      class: testClass,
    });

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toBeInTheDocument();
    expect(IconComponent).toMatchSnapshot();
    expect(IconComponent).toHaveClass(testClass);
    expect(IconComponent).toHaveClass('lucide');
    expect(IconComponent).toHaveClass('lucide-face-slightly-smiling');
  });

  it('should add a style attribute to the element', () => {
    const { container } = render(Smile, {
      style: 'position: absolute;',
    });

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('style', 'position: absolute;');
  });

  it('should render an icon slot', () => {
    const { container, getByText } = render(TestSlots);

    const textElement = getByText('Test');
    expect(textElement).toBeInTheDocument();
    expect(container).toMatchSnapshot();
  });

  it('should render the alias icon', () => {
    const { container } = render(Pen);

    const PenIconRenderedHTML = container.innerHTML;

    cleanup();

    const { container: Edit2Container } = render(Edit2);

    expect(PenIconRenderedHTML).toBe(Edit2Container.innerHTML);
  });

  it('should apply vector-effect when nonScalingStroke is set', () => {
    const { container } = render(Smile, {
      color: 'red',
      size: 48,
      nonScalingStroke: true,
    });

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('width', '48');
    expect(IconComponent).toHaveAttribute('height', '48');
    expect(IconComponent).toHaveAttribute('stroke', 'red');
    expect(IconComponent).toHaveAttribute('stroke-width', '2');
    expect(IconComponent?.firstElementChild).toHaveAttribute('vector-effect', 'non-scaling-stroke');

    expect(container.innerHTML).toMatchSnapshot();
  });

  it('should use context values from the global set properties', () => {
    const { container } = render(ContextWrapper);

    const IconComponent = container.firstElementChild;

    expect(IconComponent).toHaveAttribute('width', '32');
    expect(IconComponent).toHaveAttribute('height', '32');
    expect(IconComponent).toHaveAttribute('stroke', 'red');
    expect(IconComponent).toHaveAttribute('stroke-width', '1');
  });

  it('should replace the lucide class with defaultClass', async () => {
    const { container, rerender } = render(House, { defaultClass: 'icon', class: 'own' });

    expect(container.firstElementChild).toHaveAttribute(
      'class',
      'icon lucide-house lucide-home own',
    );
    expect(container.firstElementChild).not.toHaveAttribute('defaultclass');

    await rerender({ defaultClass: '' });
    expect(container.firstElementChild).toHaveAttribute('class', 'lucide-house lucide-home own');
  });

  it('should use defaultClass from the global props unless the icon sets it', () => {
    const { container } = render(DefaultClassWrapper);

    expect([...container.children].map((icon) => icon.getAttribute('class'))).toEqual([
      'global-icon lucide-house lucide-home',
      'icon lucide-house lucide-home',
    ]);
  });
});

describe('Icon Component Accessibility', () => {
  it('should have aria-hidden prop when no aria prop or children are present', async () => {
    const { container } = render(Smile, {
      props: {
        size: 48,
        color: 'red',
      },
    });

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('should keep aria-hidden prop when there are only children', async () => {
    const { container } = render(TestSlots);

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('should render a labelled title child and not have aria-hidden prop', async () => {
    const { container } = render(TestSlotsTitle, {
      props: {
        role: 'img',
        'aria-labelledby': 'warn-title',
      },
    });

    expect(container.firstChild).not.toHaveAttribute('aria-hidden');
    expect(container.firstChild).toHaveAttribute('role', 'img');
    expect(container.firstChild).toHaveAttribute('aria-labelledby', 'warn-title');
    expect(container.querySelector('title#warn-title')).toHaveTextContent(
      'Warning: Action cannot be undone',
    );
  });
});

describe('Per-icon data export', () => {
  it('should export __iconData and __iconNode from the svelte component module', () => {
    expect(__iconData).toBeDefined();
    expect(__iconData.name).toBe('face-slightly-smiling');
    expect(__iconData.size).toBe(24);
    expect(Array.isArray(__iconData.node)).toBe(true);
    expect(__iconData.node.length).toBeGreaterThan(0);
    expect(__iconNode).toEqual(__iconData.node);
  });
});
