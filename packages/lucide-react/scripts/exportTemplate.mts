import base64SVG from '@lucide/build-icons/utils/base64SVG';
import defineExportTemplate from '@lucide/build-icons/utils/defineExportTemplate';

const defaultViewBox = '0 0 24 24';

const toReactName = (name: string) =>
  name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

export default defineExportTemplate(
  async ({ componentName, iconName, iconData, getSvg, deprecated, deprecationReason }) => {
    const svgContents = await getSvg();
    const svgBase64 = base64SVG(svgContents);

    // Everything that doesn't depend on the props is worked out here, not on every render.
    const shapes = iconData.node.map(([tag, attributes]) => [
      tag,
      Object.fromEntries(
        Object.entries(attributes).map(([name, value]) => [toReactName(name), value]),
      ),
    ]);

    const classNames = new Set(
      ['lucide', iconData.name, ...(iconData.aliases ?? [])].map((name, index) =>
        index === 0 ? name : `lucide-${name}`,
      ),
    );

    const viewBox =
      'size' in iconData
        ? `0 0 ${iconData.size} ${iconData.size}`
        : `0 0 ${iconData.width} ${iconData.height}`;

    const iconPropsArguments = [
      'props',
      JSON.stringify([...classNames].join(' ')),
      ...(viewBox === defaultViewBox ? [] : [JSON.stringify(viewBox)]),
    ].join(', ');

    return `
import { createElement, forwardRef } from 'react';
import getIconProps from '../getIconProps';
import renderShapes from '../renderShapes';
import type { LucideProps } from '../types';

const shapes = ${JSON.stringify(shapes)} as const;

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
  const { attributes, vectorEffect, renderShape, children } = getIconProps(${iconPropsArguments});

  return (
    <svg ref={ref} {...attributes}>
      {renderShapes(shapes, vectorEffect, renderShape)}
      {children}
    </svg>
  );
});

${componentName}.displayName = ${JSON.stringify(componentName)};

export default ${componentName};
`;
  },
);
