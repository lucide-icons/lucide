import { expect, it, onTestFinished } from 'vitest';
import { createVaporApp, nextTick, shallowReactive, type VaporComponent } from 'vue';
import {
  Circle,
  createLucideIcon,
  Edit2,
  Icon,
  type LucideIconNode,
  Pen,
  Search,
  SearchIcon,
  LucideSearch,
} from '@lucide/vue/experimental/vapor';
import App from '../src/App.vue';
import CustomIcons from './CustomIcons.vue';

function mount(component: VaporComponent, props?: Record<string, unknown>) {
  const root = document.createElement('div');
  document.body.append(root);
  const app = createVaporApp(component, props);
  app.component('Circle', Circle);
  onTestFinished(() => {
    app.unmount();
    root.remove();
  });
  app.mount(root);
  return root;
}

it('shares the canonical Vapor component with its aliases', () => {
  expect(Edit2).toBe(Pen);
  expect(SearchIcon).toBe(Search);
  expect(LucideSearch).toBe(Search);
});

it('keeps named icons native when a global Circle component and an icon attribute exist', () => {
  const root = mount(App);
  const search = root.querySelector('#visible')!;
  expect(search.querySelector(':scope > circle')?.getAttribute('r')).toBe('8');
  expect(search.querySelector(':scope > path')).toBeInstanceOf(SVGPathElement);
  expect(search.querySelector('svg')).toBeNull();
  expect(search.hasAttribute('icon')).toBe(false);
  expect(search.getAttribute('data-forwarded')).toBe('yes');
});

it('preserves static shapes when wrappers forward content properties', () => {
  for (const props of [{ innerHTML: undefined }, { textContent: 'replace' }]) {
    const svg = mount(Search, props).querySelector('svg')!;
    expect([...svg.children].map((el) => el.localName)).toEqual(['path', 'circle']);
  }
});

it('keeps SVG name and decorative defaults when forwarding attributes', () => {
  const svg = mount(Search, { name: 'search-field', 'aria-hidden': undefined }).querySelector(
    'svg',
  )!;
  expect(svg.getAttribute('name')).toBe('search-field');
  expect(svg.getAttribute('aria-hidden')).toBe('true');
});

it('does not conflate an unkeyed index with an explicit numeric key', async () => {
  const node = shallowReactive<LucideIconNode[]>([
    ['circle', { r: 1 }],
    ['rect', { key: 0, width: 3 }],
    ['path', { key: 'x', d: 'M0 0h1' }],
  ]);
  const svg = mount(Icon, { icon: { node } }).querySelector('svg')!;
  const path = svg.querySelector('path');
  node.splice(0, 3, ['path', { key: 'x', d: 'M0 0h2' }], ['line', { key: 'y', x2: 8 }]);
  await nextTick();
  expect([...svg.children].map((el) => el.localName)).toEqual(['path', 'line']);
  expect(svg.firstElementChild).toBe(path);
  expect(path?.getAttribute('d')).toBe('M0 0h2');
});

it('renders and updates SVG elements in a Vapor app without interop', async () => {
  const root = mount(App);
  const search = root.querySelector('#search')!;
  const pen = root.querySelector('#pen')!;
  expect(search).toBeInstanceOf(SVGSVGElement);
  expect(search.querySelector('path')).toBeInstanceOf(SVGPathElement);
  expect(search.querySelector('circle')).toBeInstanceOf(SVGCircleElement);
  expect(search.getAttribute('viewBox')).toBe('0 0 24 24');
  expect(search.getAttribute('aria-hidden')).toBe('true');
  expect(search.getAttribute('stroke-width')).toBe('3');
  expect(search.firstElementChild?.hasAttribute('vector-effect')).toBe(false);
  expect(search.lastElementChild?.textContent).toBe('Small');
  expect(root.querySelector('#visible')?.getAttribute('aria-hidden')).toBe('false');
  expect(pen.getAttribute('width')).toBe('36');
  expect(pen.getAttribute('stroke')).toBe('orange');
  expect(pen.firstElementChild?.getAttribute('vector-effect')).toBe('non-scaling-stroke');

  root.querySelector('button')!.click();
  await nextTick();
  expect(search.getAttribute('width')).toBe('48');
  expect(search.getAttribute('height')).toBe('48');
  expect(search.getAttribute('stroke')).toBe('green');
  expect(search.getAttribute('stroke-width')).toBe('2');
  expect(search.getAttribute('data-large')).toBe('true');
  expect(search.getAttribute('aria-label')).toBe('Find');
  expect(search.hasAttribute('aria-hidden')).toBe(false);
  expect(search.lastElementChild?.textContent).toBe('Large');
  expect([...search.classList]).toEqual(
    expect.arrayContaining(['lucide', 'lucide-search', 'global', 'local', 'large']),
  );
  expect(search.querySelector('circle')?.getAttribute('vector-effect')).toBe('non-scaling-stroke');
  expect(pen.getAttribute('stroke')).toBe('blue');
  expect(pen.getAttribute('height')).toBe('60');

  search.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await nextTick();
  expect(search.getAttribute('width')).toBe('24');
  expect(search.getAttribute('aria-hidden')).toBe('true');
  expect(search.hasAttribute('aria-label')).toBe(false);
  expect(search.firstElementChild?.hasAttribute('vector-effect')).toBe(false);
  expect(search.classList.contains('large')).toBe(false);
});

it('renders all seven Lucide shapes and supports factories created after mounting Icon', () => {
  const node: LucideIconNode[] = [
    ['path', { d: 'M0 0h10' }],
    ['line', { x1: 0, x2: 10, y1: 0, y2: 10 }],
    ['polygon', { points: '0,0 10,0 10,10' }],
    ['polyline', { points: '0,0 10,0 10,10' }],
    ['circle', { cx: 4, cy: 4, r: 2 }],
    ['ellipse', { cx: 4, cy: 4, rx: 2, ry: 3 }],
    ['rect', { width: 12, height: 16 }],
  ];
  const generic = mount(Icon, { icon: { name: 'shapes', node } });
  const Shapes = createLucideIcon('Shapes', node);
  const specialized = mount(Shapes, { icon: 'unrelated', fixedIcon: 'unrelated' });
  for (const root of [generic, specialized]) {
    const shapes = [...root.querySelector('svg')!.children];
    expect(shapes.map((el) => el.localName)).toEqual(node.map(([tag]) => tag));
    expect(shapes.every((el) => el instanceof SVGElement)).toBe(true);
    expect(shapes[4].getAttribute('r')).toBe('2');
  }
});

it('supports custom icons, labelled slots and changing icon nodes', async () => {
  const root = mount(CustomIcons);
  const slash = root.querySelector('.lucide-custom-slash')!;
  const custom = root.querySelector('.lucide-custom')!;
  expect(slash.hasAttribute('aria-hidden')).toBe(false);
  expect(slash.getAttribute('aria-labelledby')).toBe('label');
  expect(slash.querySelector('#label')?.textContent).toBe('Custom slash');
  expect(custom.getAttribute('stroke-width')).toBe('2');
  expect(custom.firstElementChild).toBeInstanceOf(SVGCircleElement);
  slash.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await nextTick();
  expect(custom.firstElementChild).toBeInstanceOf(SVGLineElement);
});
