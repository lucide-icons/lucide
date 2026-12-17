import base64SVG from '@lucide/build-icons/utils/base64SVG';
import defineExportTemplate from '@lucide/build-icons/utils/defineExportTemplate';

type IconNode = [tag: string, attrs: Record<string, string | number>];

/**
 * Writes an icon's elements as static JSX, so Solid's compiler gives each one a template.
 * `vector-effect` comes first, as `buildLucideIconNode` puts it before the element's own
 * attributes. The `key` attribute exists for frameworks that render elements in a keyed loop;
 * Solid doesn't use it, and `Icon` used to render it into the markup.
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
        // A string literal in braces is still static for Solid's compiler, and it escapes the
        // value for the template and for SSR.
        return `${name}={${JSON.stringify(String(value))}}`;
      });

    return `<${tag} vector-effect={icon.vectorEffect()} ${attrs.join(' ')} />`;
  });

export default defineExportTemplate(
  async ({ componentName, iconName, iconData, getSvg, deprecated, deprecationReason }) => {
    const svgContents = await getSvg();
    const svgBase64 = base64SVG(svgContents);
    const { node, ...metadata } = iconData;
    const elements = renderElements(node as IconNode[]).join(',\n');

    // The elements and `props.children` render as one list, as in `Icon`. A slot for children
    // next to the elements in one template would add hydration markers to every icon's markup
    // and an empty text node to its DOM. The elements are created once, outside the list, so
    // changing children keeps their nodes.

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

  const elements = [
    ${elements},
  ];

  return <svg {...icon.attributes()}>{[...elements, props.children]}</svg>;
};

export default ${componentName};
`;
  },
);
