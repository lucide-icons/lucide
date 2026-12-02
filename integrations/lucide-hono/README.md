# Lucide Hono integrations

These fixtures exercise the built `@lucide/hono` package in a real Hono application.

Every fixture runs three checks:

- a production server build with Vite;
- TypeScript with `noEmit`;
- Vitest Browser Mode in Chromium, on the HTML the Hono app responds with.

The fixture also resolves the package entry point with Node's own resolver (`node --test`), since Hono apps usually run on a server runtime and the browser suite only sees the package through Vite.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-hono-vite exec playwright install chromium
pnpm test:integrations:hono
```

The fixtures depend on `@lucide/hono` through `workspace:*`, but import only its public package entry point. The root command builds `@lucide/hono` before running any consumer checks.
