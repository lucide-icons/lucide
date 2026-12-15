import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, type Plugin } from 'vitest/config';

const fixturePath = '/__lucide-fixture';

const readBuilt = (candidates: string[]) => {
  const file = candidates
    .map((candidate) => resolve(candidate))
    .find((candidate) => existsSync(candidate));

  if (!file) {
    throw new Error(
      `Built page not found. Looked in ${candidates.join(', ')}. Run \`astro build\` before the browser test.`,
    );
  }

  return readFileSync(file, 'utf8');
};

const serveBuiltSite = (): Plugin => ({
  name: 'serve-built-astro-fixture',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = req.url?.split('?')[0];
      const candidates =
        url === `${fixturePath}/about`
          ? ['dist/about/index.html', 'dist/about.html']
          : url === fixturePath
            ? ['dist/index.html']
            : undefined;

      if (!candidates) {
        next();
        return;
      }

      try {
        res.statusCode = 200;
        res.setHeader('content-type', 'text/html; charset=utf-8');
        res.end(readBuilt(candidates));
      } catch (error) {
        next(error);
      }
    });
  },
});

export default defineConfig({
  plugins: [serveBuiltSite()],
  test: {
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
