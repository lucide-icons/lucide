# Lucide React Native integrations

These fixtures exercise the built `lucide-react-native` package in real React Native apps.

`bare` is a React Native app without a framework, on the React Native version from the workspace catalog. It runs:

- production bundles for iOS and Android with Metro;
- TypeScript with `noEmit`;
- Node tests (`node --test`) that resolve the package's entry points and inspect what Metro put in the bundles;
- Vitest render tests for iOS and Android, on the native views `react-native-svg` creates.

`expo` is an Expo app. It runs:

- `expo export` for iOS, Android and the web, including Hermes bytecode;
- TypeScript with `noEmit`;
- Vitest tests that open the exported web build in Chromium.

Nothing here runs on a simulator or device, so how the native side draws an icon is not covered.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-react-native-expo exec playwright install chromium
pnpm --filter lucide-react-native build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-react-native/**' check
```

The fixtures depend on `lucide-react-native` through `workspace:*`, but import only its public package entry points. The second command builds `lucide-react-native` before running any consumer checks.

## Render tests

The render tests use [`vitest-native`](https://github.com/danfry1/vitest-native), which runs React Native's own JavaScript under Vitest and mocks only the native side. By default it also replaces `react-native-svg` with a stub. `vitest.config.ts` turns that off, because the stub would hide the props the native views receive.

It may print a warning that the installed React Native version is newer than it supports.

## Pinned versions

An Expo SDK only works with specific versions of React, React Native and `react-native-svg`, which are usually behind the catalog. The `expo` fixture pins them as aliases (`npm:react-native@0.88.2`), because Dependabot skips aliases. When moving to a new SDK, update them together, using the versions in Expo's `bundledNativeModules.json`.

`@babel/core` is pinned the same way in `bare`: React Native's Babel preset needs Babel 7, and the catalog is on Babel 8.
