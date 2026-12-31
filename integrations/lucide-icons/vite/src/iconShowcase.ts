import { Camera, Circle, Droplet, Edit2, House, type LucideIconData, Pen } from '@lucide/icons';
import {
  buildLucideDataUri,
  buildLucideIconElement,
  buildLucideIconNode,
  buildLucideSvg,
} from '@lucide/icons/build';
import { lucideDynamicIconImports, type LucideIconName } from '@lucide/icons/dynamic';
// @ts-expect-error -- the `icons/*` subpath has no type declarations, only the root entry does.
import Star from '@lucide/icons/icons/star';

const customIcon: LucideIconData = {
  name: 'consumer-line',
  node: [['path', { d: 'M4 12h16' }]],
  size: 24,
};

const withTestId = (testId: string) => ({ attributes: { 'data-testid': testId } });

export default async function renderIconShowcase(root: HTMLElement) {
  const main = document.createElement('main');
  main.setAttribute('aria-label', 'Lucide integration');

  main.innerHTML = [
    buildLucideSvg(Camera, { hasA11yProp: false, ...withTestId('static-icon') }),
    buildLucideSvg(Droplet, {
      className: 'consumer-icon',
      color: 'red',
      size: 48,
      strokeWidth: 4,
      nonScalingStroke: true,
      ...withTestId('custom-icon'),
    }),
    buildLucideSvg(Circle, {
      attributes: { 'aria-label': 'Labelled "circle"', 'data-testid': 'labelled-icon' },
    }),
  ].join('');

  main.append(
    buildLucideIconElement(document, Pen, withTestId('canonical-icon')),
    buildLucideIconElement(document, Edit2, withTestId('alias-icon')),
    buildLucideIconElement(document, Star, withTestId('subpath-icon')),
    buildLucideIconElement(document, customIcon, withTestId('icon-data-icon')),
  );

  const image = document.createElement('img');
  image.alt = 'House';
  image.dataset.testid = 'data-uri-icon';
  image.src = buildLucideDataUri(House, { size: 32 });
  main.append(image);

  // A consumer that brings its own renderer only takes the node tree.
  const [tagName, attributes, children = []] = buildLucideIconNode(House, { size: 32 });
  const output = document.createElement('output');
  output.dataset.testid = 'icon-node';
  output.textContent = `${tagName} ${attributes.width} ${children.length === House.node.length}`;
  main.append(output);

  const names: LucideIconName[] = ['circle', 'edit-2'];
  for (const name of names) {
    const { default: icon } = await lucideDynamicIconImports[name]();
    main.append(buildLucideIconElement(document, icon, withTestId(`dynamic-${name}`)));
  }

  root.replaceChildren(main);
}
