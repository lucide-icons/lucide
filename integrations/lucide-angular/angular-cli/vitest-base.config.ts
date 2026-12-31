import { defineConfig } from 'vitest/config';

export default defineConfig({
  optimizeDeps: {
    // The Angular CLI prebundles every dependency, and Vite keys that cache on the lockfile instead
    // of the content. Without this, the tests keep running the previous build of `@lucide/angular`.
    force: true,
  },
});
