# Lucide Astro integrations

These fixtures exercise `@lucide/astro` in an Astro app and in a Vite app.

Every fixture runs three checks:

- a production build;
- typecheck (`tsc --noEmit` in `vite`, `astro check` in `astro`);
- Vitest Browser Mode in Chromium.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-astro-vite exec playwright install chromium
pnpm --filter @lucide/astro build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-astro/**' check
```

The fixtures depend on `@lucide/astro` through `workspace:*`, but import only its public package entry point. The build generates the icon modules before any consumer check.
