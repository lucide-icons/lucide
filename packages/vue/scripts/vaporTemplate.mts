import { writeFile } from 'node:fs/promises';
import defineExportTemplate from '@lucide/build-icons/utils/defineExportTemplate';

export default defineExportTemplate(
  async ({ componentName, iconName, iconData, deprecated, deprecationReason }) => {
    const { node, ...metadata } = iconData;
    const shapes = node.map(([tag, attributes]) => {
      const attrs = Object.entries(attributes)
        .map(
          ([name, value]) =>
            `${name}="${String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`,
        )
        .join(' ');
      return `<${tag} ${attrs} :vector-effect="icon.vectorEffect" />`;
    });

    // rollup-plugin-dts resolves the declaration alongside each generated SFC.
    await writeFile(
      `src/vapor/generated/icons/${iconName}.vue.d.ts`,
      `import type { LucideIcon } from '../../createLucideIcon';
${deprecated ? `/** @deprecated ${deprecationReason} */` : ''}
declare const ${componentName}: LucideIcon;
export default ${componentName};
`,
    );

    return `<script setup vapor>
import { useLucideIcon } from '../../useLucideIcon';

defineOptions({ inheritAttrs: false });
const icon = useLucideIcon(${JSON.stringify(metadata)});
</script>

<template>
  <svg v-bind="icon.svgAttrs" :class="$attrs.class">
    ${shapes.join('\n    ')}
    <slot />
  </svg>
</template>`;
  },
);
