# Lucide Static integrations

These fixtures exercise the built `lucide-static` package in a real web application: the SVG strings, the SVG files and the sprite.

Every fixture runs three checks:

- a production build with Vite;
- TypeScript with `noEmit`;
- Vitest Browser Mode in Chromium.

The fixture also loads the package with Node's own resolver (`node --test`), since using the SVG strings in Node is a documented use, and checks that the SVG files, the sprite and the JSON files cover the same icons.

The icon font is not covered. It is not part of the `lucide-static` build: the release workflow creates it with `build-font` and copies it into the package.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-static-vite exec playwright install chromium
pnpm --filter lucide-static build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-static/**' check
```

The fixtures depend on `lucide-static` through `workspace:*`, but import only its public files. Build the package before running any consumer checks, as shown above.
