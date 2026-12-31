# Lucide React Native integrations

These fixtures exercise the built `lucide-react-native` package in a real React Native application.

Every fixture runs three checks:

- a production bundle for Android and for iOS with Metro;
- TypeScript with `noEmit` and the `react-native` condition;
- Vitest Browser Mode in Chromium, with `react-native-web` and the web build of `react-native-svg`.

The browser suite covers React Native on the web. The Android and iOS bundles are built, which proves that Metro resolves every module, but not run on a device. The fixture also resolves the package entry points with Node's own resolver (`node --test`).

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-react-native-metro exec playwright install chromium
pnpm --filter lucide-react-native build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-react-native/**' check
```

The fixtures depend on `lucide-react-native` through `workspace:*`, but import only its public package entry points. Build the package before running any consumer checks, as shown above.
