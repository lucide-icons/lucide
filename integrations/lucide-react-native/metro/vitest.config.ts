import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { configDefaults, defineConfig } from 'vitest/config';

// react-native-web and the web build of react-native-svg are how React Native apps, Expo's web
// target included, run in a browser. Metro picks the `.web.js` files by platform, Vite needs to be
// told about them.
const extensions = ['.web.tsx', '.web.ts', '.web.js', '.mjs', '.js', '.ts', '.tsx', '.json'];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { 'react-native': 'react-native-web' },
    extensions,
    dedupe: ['react', 'react-dom', 'react-native-svg', 'react-native-web'],
  },
  optimizeDeps: {
    rolldownOptions: { resolve: { extensions } },
  },
  test: {
    exclude: [...configDefaults.exclude, 'tests/*.node.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
