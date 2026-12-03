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
    const [title, setTitle] = createSignal(initialAppProps.title);
    const [label, setLabel] = createSignal(initialAppProps.label);

    dispose = hydrate(
      () => (
        <HydrationApp
          size={size()}
          color={color()}
          class={className()}
          nonScalingStroke={nonScalingStroke()}
          title={title()}
          label={label()}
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

  it('claims children and updates them', () => {
    const serverNodes = [...container.querySelectorAll('svg, svg *')];
    const inbox = container.querySelector('.lucide-inbox')!;
    const binary = container.querySelector('.lucide-binary')!;
    const database = container.querySelector('.lucide-database-arrow-down')!;
    const binaryElements = [...binary.querySelectorAll('path, rect')];

    // Server markup: the icon's elements, then the children, with no hydration markers.
    expect(inbox.lastElementChild!.localName).toBe('title');
    expect(inbox.lastElementChild).toHaveTextContent('Inbox');
    expect(binary.lastElementChild!.localName).toBe('desc');
    expect(binary.lastElementChild).toHaveTextContent('initial');
    expect(binary.querySelector('title')).toBeNull();
    expect(database.lastChild!.nodeValue).toBe('initial');
    for (const svg of [inbox, binary, database]) expect(svg.innerHTML).not.toContain('<!--');

    const [title, setTitle] = createSignal<string>();
    const [label, setLabel] = createSignal(initialAppProps.label);
    const [nonScalingStroke, setNonScalingStroke] = createSignal(false);

    dispose = hydrate(
      () => (
        <HydrationApp
          {...initialAppProps}
          nonScalingStroke={nonScalingStroke()}
          title={title()}
          label={label()}
        />
      ),
      container,
    );
    flush();

    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expectSameNodes(container.querySelectorAll('svg, svg *'), serverNodes);
    expect(inbox).not.toHaveAttribute('aria-hidden');

    setTitle('Binary');
    setLabel('updated');
    setNonScalingStroke(true);
    flush();

    expect(container.querySelector('.lucide-binary')).toBe(binary);
    expectSameNodes(binary.querySelectorAll('path, rect'), binaryElements);
    expect([...binary.children].map((child) => child.localName)).toEqual([
      ...binaryElements.map((element) => element.localName),
      'title',
      'desc',
    ]);
    expect(binary.querySelector('title')).toHaveTextContent('Binary');
    expect(binary.querySelector('desc')).toHaveTextContent('updated');
    for (const element of binaryElements) {
      expect(element).toHaveAttribute('vector-effect', 'non-scaling-stroke');
    }
    expect(database.lastChild!.nodeValue).toBe('updated');
    expect(container.querySelector('.icon-with-children desc')).toHaveTextContent('updated');

    setTitle(undefined);
    flush();

    expect(binary.querySelector('title')).toBeNull();
    expectSameNodes(binary.querySelectorAll('path, rect'), binaryElements);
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
