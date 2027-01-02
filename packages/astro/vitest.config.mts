import astro from '@astrojs/vite-plugin-astro';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [astro()],
  test: {
    environment: 'node',
    globals: true,
    setupFiles: './tests/setupVitest.js',
  },
});
