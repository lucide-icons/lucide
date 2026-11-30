import { afterEach, beforeEach, describe, expect, inject, it, vi } from 'vitest';
import { createSignal, flush } from 'solid-js';
import { hydrate } from '@solidjs/web';
import HydrationApp, { initialAppProps } from './HydrationApp';
import { expectSameNodes } from '../expectSameNodes';

// Installs `_$HY`, as the script Solid's server adds to the page would.
new Function(inject('hydrationScript'))();

describe('Hydrating server-rendered icons', () => {
  let container: HTMLDivElement;
  let dispose: (() => void) | undefined;
  const warn = vi.spyOn(console, 'warn');
  const error = vi.spyOn(console, 'error');

  beforeEach(() => {
    warn.mockClear();
    error.mockClear();
    container = document.createElement('div');
    container.innerHTML = inject('hydrationHtml');
    document.body.append(container);
  });

  afterEach(() => {
    dispose?.();
    container.remove();
  });

  it('claims the server-rendered nodes and applies prop updates', () => {
    const serverNodes = [...container.querySelectorAll('svg, svg *')];
    expect(serverNodes.length).toBeGreaterThan(10);

    const [size, setSize] = createSignal(initialAppProps.size);
    const [color, setColor] = createSignal(initialAppProps.color);
    const [className, setClassName] = createSignal(initialAppProps.class);
    const [nonScalingStroke, setNonScalingStroke] = createSignal(initialAppProps.nonScalingStroke);

    dispose = hydrate(
      () => (
        <HydrationApp
          size={size()}
          color={color()}
          class={className()}
          nonScalingStroke={nonScalingStroke()}
        />
      ),
      container,
    );
    flush();

    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    // Hydration reused every server-rendered element instead of creating new ones.
    expectSameNodes(container.querySelectorAll('svg, svg *'), serverNodes);

    const house = container.querySelector('.lucide-house')!;
    expect(house).toHaveAttribute('width', '24');
    expect(house).toHaveClass('lucide', 'lucide-house', 'lucide-home', 'initial');
    expect(house.querySelector('path')).not.toHaveAttribute('vector-effect');

    setSize(48);
    setColor('red');
    setClassName('updated');
    setNonScalingStroke(true);
    flush();

    expect(house).toHaveAttribute('width', '48');
    expect(house).toHaveAttribute('height', '48');
    expect(house).toHaveAttribute('stroke', 'red');
    expect(house).toHaveClass('updated');
    expect(house).not.toHaveClass('initial');
    for (const path of house.querySelectorAll('path')) {
      expect(path).toHaveAttribute('vector-effect', 'non-scaling-stroke');
    }
    expect(container.querySelector('.lucide-badge-info')).toHaveAttribute('width', '48');
    expect(container.querySelector('.lucide-badge-info')).toHaveAttribute('stroke-width', '1');

    setNonScalingStroke(false);
    flush();
    expect(house.querySelector('path')).not.toHaveAttribute('vector-effect');
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it('rejects re-created nodes in the reuse check', () => {
    const serverNodes = [...container.querySelectorAll('svg, svg *')];
    for (const svg of container.querySelectorAll('svg')) svg.replaceWith(svg.cloneNode(true));
    const clones = container.querySelectorAll('svg, svg *');

    // Same markup, different nodes: structural equality can't tell them apart.
    expect([...clones]).toEqual(serverNodes);
    expect(() => expectSameNodes(clones, serverNodes)).toThrow();
  });
});
