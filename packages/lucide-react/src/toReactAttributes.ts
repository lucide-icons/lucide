import type { SVGAttributes } from './types';

const toReactName = (name: string) => {
  if (name === 'class') return 'className';
  if (/^(aria|data)-/.test(name)) return name;

  return name.replace(/[-:]([a-z])/g, (_, letter: string) => letter.toUpperCase());
};

/** Renames the SVG attributes of custom icon data, such as `stroke-width`, to their React names. */
export default function toReactAttributes(attributes: Readonly<SVGAttributes>): SVGAttributes {
  const reactAttributes: Record<string, unknown> = {};

  for (const [name, value] of Object.entries(attributes)) {
    reactAttributes[toReactName(name)] = value;
  }

  return reactAttributes;
}
