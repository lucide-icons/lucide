# Lucide Lab integrations

These fixtures exercise the built `@lucide/lab` package in a real application. Lab icons are only data, so they are rendered with `lucide` and with the `Icon` component of `lucide-react`.

Every fixture runs three checks:

- a production build with Vite;
- TypeScript with `noEmit`;
- Vitest Browser Mode in Chromium.

The fixture also resolves the package entry point with Node's own resolver (`node --test`), since the browser suite only sees the package through Vite.

Lab icons can move to the main library. When that happens to an icon the fixture uses, replace it with another one.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-lab-vite exec playwright install chromium
pnpm --filter @lucide/lab build
pnpm --filter lucide build
pnpm --filter lucide-react build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-lab/**' check
```

The fixtures depend on `@lucide/lab`, `lucide` and `lucide-react` through `workspace:*`, but import only their public package entry points. Build them before running any consumer checks, as shown above.
