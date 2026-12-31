import plugins from '@lucide/rollup-plugins';
import preserveDirectives from 'rollup-plugin-preserve-directives';
import pkg from './package.json' with { type: 'json' };
import dts from 'rollup-plugin-dts';
import getAliasesEntryNames from './scripts/getAliasesEntryNames.mts';

const dtsOptions = {
  includeExternal: ['@lucide/shared/types'],
  tsconfig: './tsconfig.json',
};

const aliasesEntries = await getAliasesEntryNames();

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
    inputs: [
      ...inputs,
      'src/dynamic.ts',
      'src/dynamicIconImports.ts',
      'src/DynamicIcon.ts',
      ...aliasesEntries,
    ],
    outputDir: 'dist/esm',
    preserveModules: true,
    extension: 'mjs',
  },
];

// Only add the license banner to getIconProps.mjs in ESM builds, so it appears once in a bundle
// (#3744). Every icon imports getIconProps, and so does Icon. The CJS build is one
// file and keeps its banner.
const licenseModuleMatcher = /[/\\]src[/\\]getIconProps\.ts$/;
const isNotLicenseChunk = (chunk) => !licenseModuleMatcher.test(chunk.facadeModuleId ?? '');

const configs = bundles.map(
  ({ inputs, outputDir, format, minify, preserveModules, entryFileNames, extension = 'js' }) => ({
    input: inputs,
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
    external: ['react', 'prop-types'],
    output: {
      name: packageName,
      ...(preserveModules
        ? {
            dir: outputDir,
            entryFileNames: entryFileNames ?? `[name].${extension}`,
          }
        : {
            file: `${outputDir}/${outputFileName}.${extension}`,
          }),
      format,
      sourcemap: true,
      preserveModules,
      preserveModulesRoot: 'src',
      globals: {
        react: 'react',
        'prop-types': 'PropTypes',
      },
    },
  }),
);

export default [
  {
    input: 'src/types.ts',
    output: { file: 'dist/types.d.ts', format: 'es' },
    plugins: [dts(dtsOptions)],
  },
  // These entries only exist as ES modules, so their types are `.d.mts`. Built together, they share
  // the icon map and the common types instead of each including a copy. Every declaration file is
  // named after its source module. The types are an entry too: they end up in the declarations of
  // other libraries, so their file name can't contain a hash.
  {
    input: {
      dynamic: 'src/dynamic.ts',
      dynamicIconImports: 'src/dynamicIconImports.ts',
      'lucide-icon': 'src/lucide-icon.d.ts',
      types: 'src/types.ts',
    },
    output: {
      dir: 'dist',
      format: 'es',
      entryFileNames: '[name].d.mts',
    },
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
