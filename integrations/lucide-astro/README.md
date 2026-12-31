# Lucide Astro integrations

These fixtures exercise the `@lucide/astro` package in a real Astro site.

Every fixture runs three checks:

- a production build with Astro;
- type checking with `astro check`;
- Vitest Browser Mode in Chromium, on the HTML that the build wrote.

The browser suite reads `dist/index.html`, so build the fixture before running `test:browser` on its own. The fixture also resolves the package entry points with Node's own resolver (`node --test`), since the build only sees them through Vite.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-astro exec playwright install chromium
pnpm --filter @lucide/astro build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-astro/**' check
```

The fixtures depend on `@lucide/astro` through `workspace:*`, but import only its public package entry points. Build the package before running any consumer checks, as shown above.
