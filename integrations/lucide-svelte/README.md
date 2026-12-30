# Lucide Svelte integrations

These fixtures exercise the built `@lucide/svelte` package in real consumer frameworks.

Every fixture runs three checks:

- a framework production build;
- TypeScript with `svelte-check` (`noEmit`);
- Vitest Browser Mode in Chromium.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-svelte-vite exec playwright install chromium
pnpm --filter @lucide/svelte build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-svelte/**' check
```

The fixtures depend on `@lucide/svelte` through `workspace:*`, but import only its public package entry point. The first command builds `@lucide/svelte` before running any consumer checks.
