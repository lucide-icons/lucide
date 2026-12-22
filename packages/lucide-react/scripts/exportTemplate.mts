import base64SVG from '@lucide/build-icons/utils/base64SVG';
import defineExportTemplate from '@lucide/build-icons/utils/defineExportTemplate';

export default defineExportTemplate(
  async ({
    componentName,
    iconName,
    children,
    iconData: { aliases = [] },
    getSvg,
    deprecated,
    deprecationReason,
  }) => {
    const svgContents = await getSvg();
    const svgBase64 = base64SVG(svgContents);
    const classes = ['lucide', ...new Set([iconName, ...aliases].map((name) => `lucide-${name}`))];

    return `
import createIcon from '../createIcon';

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
const ${componentName} = /*#__PURE__*/ createIcon('${componentName}', '${classes.join(' ')}', ${JSON.stringify(children)});

export default ${componentName};
`;
  },
);
