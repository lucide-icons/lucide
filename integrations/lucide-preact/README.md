# Lucide Preact integrations

These fixtures exercise the built `lucide-preact` package in real consumer frameworks.

Every fixture runs three checks:

- a framework production build;
- TypeScript with `noEmit`;
- Vitest Browser Mode in Chromium.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-preact-vite exec playwright install chromium
pnpm --filter lucide-preact build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-preact/**' check
```

The fixtures depend on `lucide-preact` through `workspace:*`, but import only its public package entry point. The second command builds `lucide-preact` before running any consumer checks.
