import { basename } from 'node:path';
import plugins from '@lucide/rollup-plugins';
import pkg from './package.json' with { type: 'json' };
import { compileScript, parse } from 'vue-vapor/compiler-sfc';
import dts from 'rollup-plugin-dts';

const vapor = {
  name: 'lucide-vapor',
  transform(source, filename) {
    if (!filename.endsWith('.vue')) return;
    const { descriptor, errors } = parse(source, { filename });
    if (errors.length) throw errors[0];
    const { content, map } = compileScript(descriptor, {
      id: `lucide-${basename(filename, '.vue')}`,
      inlineTemplate: true,
      isProd: true,
    });
    return { code: content, map };
  },
};

const dtsOptions = {
  includeExternal: ['@lucide/shared/types'],
  tsconfig: './tsconfig.json',
};

const packageName = '@lucide/vue';
const outputFileName = 'lucide-vue';
const outputDir = 'dist';
const inputs = ['src/lucide-vue.ts'];
const bundles = [
  {
    format: 'cjs',
    inputs,
    outputDir,
  },
  {
    format: 'esm',
    inputs,
    outputDir,
    preserveModules: true,
    extension: 'mjs',
  },
];

const configs = bundles
  .map(({ inputs, outputDir, format, minify, preserveModules, extension = 'js' }) =>
    inputs.map((input) => ({
      input: preserveModules ? [input, 'src/vapor/index.ts'] : input,
      plugins: [vapor, ...plugins({ pkg, minify })],
      external: ['vue'],
      output: {
        name: packageName,
        ...(preserveModules
          ? {
              dir: `${outputDir}/${format}`,
              entryFileNames: `[name].${extension}`,
            }
          : {
              file: `${outputDir}/${format}/${outputFileName}.${extension}`,
            }),
        format,
        preserveModules,
        preserveModulesRoot: 'src',
        sourcemap: true,
        globals: {
          vue: 'vue',
        },
      },
    })),
  )
  .flat();

export default [
  {
    input: inputs[0],
    output: [
      {
        file: `dist/${outputFileName}.d.ts`,
        format: 'es',
      },
    ],
    plugins: [dts(dtsOptions)],
  },
  {
    input: `src/${outputFileName}.suffixed.ts`,
    output: [
      {
        file: `dist/${outputFileName}.suffixed.d.ts`,
        format: 'es',
      },
    ],
    plugins: [dts(dtsOptions)],
  },
  {
    input: `src/${outputFileName}.prefixed.ts`,
    output: [
      {
        file: `dist/${outputFileName}.prefixed.d.ts`,
        format: 'es',
      },
    ],
    plugins: [dts(dtsOptions)],
  },
  {
    input: 'src/vapor/index.ts',
    output: { file: 'dist/vapor.d.ts', format: 'es', paths: { 'vue-vapor': 'vue' } },
    plugins: [dts(dtsOptions)],
  },
  ...configs,
];
