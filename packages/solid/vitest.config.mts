import { defineConfig } from 'vitest/config';
import solidPlugin from '@solidjs/vite-plugin';

const shared = {
  globals: true,
  environment: 'jsdom',
  setupFiles: './tests/setupVitest.js',
};

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [solidPlugin()],
        test: { ...shared, name: 'client', include: ['tests/*.spec.tsx'] },
      },
      {
        // The plugin compiles test files without hydration support unless asked to, since
        // component tests normally render from scratch. These hydrate server-rendered markup.
        plugins: [solidPlugin({ ssr: true, solid: { hydratable: true } })],
        test: {
          ...shared,
          name: 'ssr',
          include: ['tests/ssr/*.spec.tsx'],
          globalSetup: './tests/ssr/globalSetup.ts',
        },
      },
    ],
  },
});
