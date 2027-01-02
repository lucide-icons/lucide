import { fileURLToPath } from 'node:url';
import astro from '@astrojs/vite-plugin-astro';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, type Plugin } from 'vitest/config';
import { fixturePath } from './src/fixturePath.ts';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const serveFixture = (): Plugin => ({
  name: 'lucide-astro-fixture',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = req.url?.split('?')[0];
      if (url !== fixturePath && url !== `${fixturePath}/about`) {
        next();
        return;
      }

      try {
        const { renderPage } = await server.ssrLoadModule('/src/render.ts');
        const html = await renderPage(url === `${fixturePath}/about` ? 'about' : 'home');
        res.statusCode = 200;
        res.setHeader('content-type', 'text/html; charset=utf-8');
        res.end(html);
      } catch (error) {
        next(error);
      }
    });
  },
});

export default defineConfig({
  plugins: [astro(), serveFixture()],
  server: {
    fs: {
      // Icon.astro lives in the workspace package, outside this Vite root.
      allow: [repoRoot],
    },
  },
  environments: {
    client: {
      build: {
        outDir: 'dist/client',
      },
    },
    ssr: {
      build: {
        outDir: 'dist/server',
        rolldownOptions: {
          input: 'src/render.ts',
        },
      },
    },
  },
  test: {
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
