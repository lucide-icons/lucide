import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { toPascalCase } from '@lucide/helpers';

// Backs `@lucide/angular/icons/*` with re-exports of the bundle, so each icon class exists once.
const icons = (await readdir('src/icons'))
  .filter((file) => file.endsWith('.ts') && file !== 'lucide-angular.ts')
  .map((file) => file.slice(0, -'.ts'.length));

await mkdir('dist/icons', { recursive: true });
await mkdir('dist/types/icons', { recursive: true });

await Promise.all(
  icons.map(async (icon) => {
    const componentName = `Lucide${toPascalCase(icon)}`;
    const reExport = `export { ${componentName} as default, ${componentName} } from`;

    await writeFile(`dist/icons/${icon}.mjs`, `${reExport} '../fesm2022/lucide-angular.mjs';\n`);
    await writeFile(`dist/types/icons/${icon}.d.ts`, `${reExport} '../lucide-angular.js';\n`);
  }),
);
