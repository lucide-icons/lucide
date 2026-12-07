<script lang="ts" setup>
import { computed } from 'vue';
import { SANDBOX_TEMPLATES, type SandpackProps } from 'sandpack-vue3';
import Sandpack from './Sandpack.vue';

const props = defineProps<SandpackProps>();

// Solid 2's official Vite plugin needs Vite 8 and a native compiler, which Sandpack's
// Nodebox can't run. So we keep the template's Vite 4 + esbuild-wasm and compile JSX
// with Solid 2's Babel plugin directly.
const viteConfig = `import { defineConfig } from 'vite';
import { transformAsync } from '@babel/core';
import tsPreset from '@babel/preset-typescript';
import solidJsx from '@solidjs/babel-plugin';

function solid() {
  return {
    name: 'solid-jsx',
    enforce: 'pre',
    async transform(code, id) {
      if (!/\\.[jt]sx$/.test(id)) return;
      const result = await transformAsync(code, {
        filename: id,
        babelrc: false,
        configFile: false,
        sourceMaps: true,
        presets: [[tsPreset, { isTSX: true, allExtensions: true, onlyRemoveTypeImports: true }]],
        plugins: [[solidJsx, { moduleName: '@solidjs/web', generate: 'dom' }]],
      });
      return result && { code: result.code ?? '', map: result.map };
    },
  };
}

export default defineConfig({
  plugins: [solid()],
  build: { target: 'esnext' },
  resolve: { conditions: ['development', 'browser'] },
});
`;

const indexFile = `import { render } from '@solidjs/web';
import App from './App';

import './styles.css';

render(() => <App />, document.getElementById('app')!);
`;

const packageJson = JSON.stringify(
  {
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vite build',
      serve: 'vite preview',
    },
    dependencies: {
      'solid-js': '^2.0.5',
      '@solidjs/web': '^2.0.5',
      '@lucide/solid': 'latest',
    },
    devDependencies: {
      vite: '4.2.2',
      'esbuild-wasm': '^0.17.19',
      '@babel/core': '^7.26.0',
      '@babel/preset-typescript': '^7.26.0',
      '@solidjs/babel-plugin': '^2.0.4',
    },
    main: '/index.tsx',
  },
  null,
  2,
);

const files = computed(() => ({
  ...SANDBOX_TEMPLATES['vite-solid'].files,
  '/vite.config.ts': { code: viteConfig, hidden: true },
  '/index.tsx': { code: indexFile, hidden: true },
  '/package.json': { code: packageJson, hidden: true },
  // The example's own files go last, so they win over the template's.
  ...props.files,
}));
</script>

<template>
  <Sandpack
    v-bind="props"
    template="vite-solid"
    :files="files"
  />
</template>
