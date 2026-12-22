import base64SVG from '@lucide/build-icons/utils/base64SVG';
import defineExportTemplate from '@lucide/build-icons/utils/defineExportTemplate';

type IconNode = [tag: string, attrs: Record<string, string | number>];

const toCamelCase = (name: string) =>
  name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

/**
 * Writes an icon's elements as static JSX, so the component doesn't map an icon node to elements
 * on every render. `vectorEffect` comes first, as `buildLucideIconNode` puts it before the
 * element's own attributes. The elements are positional children, so they need no `key`.
 */
const renderElements = (node: IconNode[]) =>
  node.map(([tag, attributes]) => {
    if (!/^[a-z][a-zA-Z]*$/.test(tag)) {
      throw new Error(`Unexpected icon element <${tag}>`);
    }

    const attrs = Object.entries(attributes)
      .filter(([name]) => name !== 'key')
      .map(([name, value]) => {
        if (!/^[a-z][a-zA-Z0-9-]*$/.test(name)) {
          throw new Error(`Unexpected attribute "${name}" on <${tag}>`);
        }

        const text = String(value);

        // A plain JSX string attribute when the value needs no escaping.
        return /^[\w\s.,-]*$/.test(text)
          ? `${toCamelCase(name)}="${text}"`
          : `${toCamelCase(name)}={${JSON.stringify(text)}}`;
      });

    return `<${tag} vectorEffect={icon.vectorEffect} ${attrs.join(' ')} />`;
  });

export default defineExportTemplate(
  async ({ componentName, iconName, iconData, getSvg, deprecated, deprecationReason }) => {
    const svgContents = await getSvg();
    const svgBase64 = base64SVG(svgContents);
    const { node, ...metadata } = iconData;
    const elements = renderElements(node as IconNode[]).join('\n');

    // The component reads `iconMeta` only. `__iconData` and `__iconNode` are built from plain
    // literals and references, so a bundler drops the icon node when nothing imports them.

    return `
import { createElement, forwardRef } from 'react';
import resolveLucideIcon, { type LucideIconMetadata } from '../resolveLucideIcon';
import type { LucideIconNode, LucideIconData, LucideProps } from '../types';

const iconMeta: LucideIconMetadata = ${JSON.stringify(metadata)};

const iconNode: LucideIconNode[] = ${JSON.stringify(node)};

export const __iconData: LucideIconData = ${JSON.stringify(metadata).slice(0, -1)}, node: iconNode };

/**
 * @deprecated Access \`__iconData\` instead.
 */
export const __iconNode: LucideIconNode[] = iconNode;

/**
 * @component @name ${componentName}
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,${svgBase64}) - https://lucide.dev/icons/${iconName}
 * @see https://lucide.dev/guide/packages/lucide-react - Documentation
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 * ${deprecated ? `@deprecated ${deprecationReason}` : ''}
 */
const ${componentName} = forwardRef<SVGSVGElement, LucideProps>((props, ref) => {
  const icon = resolveLucideIcon(props, iconMeta);

  return (
    <svg ref={ref} {...icon.attributes}>
      ${elements}
      {props.children}
    </svg>
  );
});

${componentName}.displayName = ${JSON.stringify(componentName)};

export default ${componentName};
`;
  },
);
