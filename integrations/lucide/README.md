# Lucide integrations

These fixtures exercise the built `lucide` package in a real web application.

Every fixture runs three checks:

- a production build with Vite;
- TypeScript with `noEmit`;
- Vitest Browser Mode in Chromium.

The browser suite also loads the UMD bundles with a classic script tag, the way a page uses them from a CDN. The fixture resolves the package entry point with Node's own resolver (`node --test`) as well, since the browser suite only sees the package through Vite.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-lucide-vite exec playwright install chromium
pnpm --filter lucide build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide/**' check
```

The fixtures depend on `lucide` through `workspace:*`, but import only its public package entry points. Build the package before running any consumer checks, as shown above.
