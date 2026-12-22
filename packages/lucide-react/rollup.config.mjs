import plugins from '@lucide/rollup-plugins';
import preserveDirectives from 'rollup-plugin-preserve-directives';
import pkg from './package.json' with { type: 'json' };
import dts from 'rollup-plugin-dts';
import { readdirSync } from 'node:fs';
import getAliasesEntryNames from './scripts/getAliasesEntryNames.mts';

const dtsOptions = {
  includeExternal: ['@lucide/shared/types'],
  tsconfig: './tsconfig.json',
};

const aliasesEntries = await getAliasesEntryNames();

// Every icon file is an entry of the ESM build, so Rollup keeps its `__iconData` and `__iconNode`
// exports. The icon components don't use them, and exports of modules that are not an entry are
// removed when nothing in the build imports them. `DynamicIcon` reads `__iconData` at run time.
const iconEntries = readdirSync('src/icons')
  .filter((fileName) => fileName.endsWith('.tsx'))
  .map((fileName) => `src/icons/${fileName}`);

const packageName = 'LucideReact';
const outputFileName = 'lucide-react';
const inputs = [`src/lucide-react.ts`];
const bundles = [
  {
    format: 'cjs',
    inputs,
    outputDir: 'dist/cjs',
    extension: 'js',
  },
  {
    format: 'esm',
    inputs: [[...inputs, ...iconEntries]],
    outputDir: 'dist/esm',
    preserveModules: true,
    extension: 'mjs',
  },
  {
    format: 'esm',
    inputs: ['src/dynamicIconImports.ts', 'src/DynamicIcon.ts', ...aliasesEntries],
    outputDir: 'dist/esm',
    external: [/src/],
    preserveModules: true,
    extension: 'mjs',
    paths: (id) => {
      if (id.match(/src/)) {
        const [, modulePath] = id.match(/src\/(.*)\.tsx?$/);

        return `./${modulePath}.mjs`;
      }
    },
  },
  {
    format: 'esm',
    inputs: ['src/dynamic.ts'],
    outputFile: 'dynamic.mjs',
    external: [/src/],
    extension: 'mjs',
    paths: (id) => {
      if (id.match(/src/)) {
        const [, modulePath] = id.match(/src\/(.*)\.tsx?$/);

        return `dist/esm/${modulePath}.mjs`;
      }
    },
  },
];

// Only add the license banner to resolveLucideIcon.mjs in ESM builds, so it appears once in a
// bundle (#3744). Every icon imports resolveLucideIcon, and so does Icon. The CJS build is one
// file and keeps its banner.
const licenseModuleMatcher = /[/\\]src[/\\]resolveLucideIcon\.ts$/;
const isNotLicenseChunk = (chunk) => !licenseModuleMatcher.test(chunk.facadeModuleId ?? '');

const configs = bundles
  .map(
    ({
      inputs,
      outputDir,
      outputFile,
      format,
      minify,
      preserveModules,
      entryFileNames,
      extension = 'js',
      external = [],
      paths,
    }) =>
      inputs.map((input) => ({
        input,
        plugins: [
          ...plugins({
            pkg,
            minify,
            // The icons are written as JSX. The classic transform keeps `react/jsx-runtime` out
            // of the output, which React 16 doesn't have. The tsconfig is left out because its
            // `jsx: react-jsx`, used for the tests, would override these options.
            esbuildOptions: { tsconfig: false, jsx: 'transform', jsxFactory: 'createElement' },
            licenseBannerExclude: format === 'esm' ? isNotLicenseChunk : undefined,
          }),
          // Make sure we emit "use client" directive to make it compatible with Next.js
          preserveDirectives({
            include: ['src/lucide-react.ts', 'src/DynamicIcon.ts'],
            suppressPreserveModulesWarning: true,
          }),
        ],
        external: ['react', 'prop-types', ...external],
        output: {
          name: packageName,
          ...(preserveModules
            ? {
                dir: outputDir,
                entryFileNames: entryFileNames ?? `[name].${extension}`,
              }
            : {
                file: outputFile ?? `${outputDir}/${outputFileName}.${extension}`,
              }),
          paths,
          format,
          sourcemap: true,
          preserveModules,
          preserveModulesRoot: 'src',
          globals: {
            react: 'react',
            'prop-types': 'PropTypes',
          },
        },
      })),
  )
  .flat();

export default [
  {
    input: 'src/types.ts',
    output: { file: 'dist/lucide-types.d.ts', format: 'es' },
    plugins: [dts(dtsOptions)],
  },
  {
    input: 'src/lucide-icon.d.ts',
    output: { file: 'dist/lucide-icon.d.mts', format: 'es' },
    plugins: [dts(dtsOptions)],
  },
  {
    input: 'src/dynamicIconImports.ts',
    output: [
      {
        file: `dynamicIconImports.d.ts`,
        format: 'es',
      },
      // Extra declaration file with .d.mts extension for better compatibility with ESM environments
      {
        file: `dynamicIconImports.d.mts`,
        format: 'es',
      },
    ],
    plugins: [dts(dtsOptions)],
  },
  {
    input: 'src/dynamic.ts',
    output: [
      {
        file: `dynamic.d.ts`,
        format: 'es',
      },
      // Extra declaration file with .d.mts extension for better compatibility with ESM environments
      {
        file: `dynamic.d.mts`,
        format: 'es',
      },
    ],
    plugins: [dts(dtsOptions)],
  },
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
  ...configs,
];
