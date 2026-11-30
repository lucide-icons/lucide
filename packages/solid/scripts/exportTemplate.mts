import base64SVG from '@lucide/build-icons/utils/base64SVG';
import defineExportTemplate from '@lucide/build-icons/utils/defineExportTemplate';

type IconNode = [tag: string, attrs: Record<string, string | number>];

/**
 * Writes an icon's children as static JSX elements, so Solid's compiler puts them in the icon's
 * template. `vector-effect` comes first, as `buildLucideIconNode` puts it before the child's own
 * attributes. The `key` attribute exists for frameworks that render children in a keyed loop;
 * Solid doesn't use it, and `Icon` used to render it into the markup.
 */
const renderChildren = (node: IconNode[]) =>
  node
    .map(([tag, attributes]) => {
      if (!/^[a-z][a-zA-Z]*$/.test(tag)) {
        throw new Error(`Unexpected icon element <${tag}>`);
      }

      const attrs = Object.entries(attributes)
        .filter(([name]) => name !== 'key')
        .map(([name, value]) => {
          if (!/^[a-z][a-zA-Z0-9-]*$/.test(name)) {
            throw new Error(`Unexpected attribute "${name}" on <${tag}>`);
          }
          // A string literal in braces is still static for Solid's compiler, and it escapes the
          // value for the template and for SSR.
          return `${name}={${JSON.stringify(String(value))}}`;
        });

      return `<${tag} vector-effect={icon.vectorEffect()} ${attrs.join(' ')} />`;
    })
    .join('\n');

export default defineExportTemplate(
  async ({ componentName, iconName, iconData, getSvg, deprecated, deprecationReason }) => {
    const svgContents = await getSvg();
    const svgBase64 = base64SVG(svgContents);
    const { node, ...metadata } = iconData;

    return `
import useLucideIcon, { type LucideIconMetadata } from '../useLucideIcon';
import type { LucideProps } from '../types';

const iconData: LucideIconMetadata = ${JSON.stringify(metadata)};

/**
 * @component @name ${componentName}
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,${svgBase64}) - https://lucide.dev/icons/${iconName}
 * @see https://lucide.dev/guide/solid - Documentation
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 * ${deprecated ? `@deprecated ${deprecationReason}` : ''}
 */
const ${componentName} = (props: LucideProps) => {
  const icon = useLucideIcon(props, iconData);

  return (
    <svg {...icon.attributes()}>
      ${renderChildren(node as IconNode[])}
    </svg>
  );
};

export default ${componentName};
`;
  },
);
