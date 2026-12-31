# Lucide Icons integrations

These fixtures exercise the built `@lucide/icons` package in a real web application, which renders the icon data with the package's own builders.

Every fixture runs three checks:

- a production build with Vite;
- TypeScript with `noEmit`;
- Vitest Browser Mode in Chromium.

The fixture also resolves the package entry points with Node's own resolver (`node --test`) and builds icons to a string, since the browser suite only sees the package through Vite.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-icons-vite exec playwright install chromium
pnpm --filter @lucide/icons build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-icons/**' check
```

The fixtures depend on `@lucide/icons` through `workspace:*`, but import only its public package entry points. Build the package before running any consumer checks, as shown above.
