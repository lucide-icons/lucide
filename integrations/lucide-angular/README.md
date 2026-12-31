# Lucide Angular integrations

These fixtures exercise the built `@lucide/angular` package in a real Angular application.

Every fixture runs three checks:

- a production build with the Angular CLI;
- the Angular compiler with `noEmit`, for the application and its tests;
- the Angular CLI unit test builder, which runs Vitest Browser Mode in Chromium.

The browser suite bootstraps the application with the same configuration as `main.ts`. pnpm links the fixture to `packages/angular/dist`, the directory that is published.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-angular-cli exec playwright install chromium
pnpm --filter @lucide/angular build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-angular/**' check
```

The fixtures depend on `@lucide/angular` through `workspace:*`, but import only its public package entry point. Build the package before running any consumer checks, as shown above.
