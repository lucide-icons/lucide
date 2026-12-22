# Lucide React integrations

These fixtures exercise the built `lucide-react` package in real consumer frameworks.

Every fixture runs three checks:

- a framework production build;
- TypeScript with `noEmit`;
- Vitest Browser Mode in Chromium.

The React Router fixture also resolves the package entry points with Node's own resolver (`node --test`), since the browser suite only sees them through Vite.

From the repository root, install Chromium once and run the complete suite:

```sh
pnpm --filter @lucide/integration-react-vite exec playwright install chromium
pnpm --filter lucide-react build
pnpm -r --workspace-concurrency=1 --filter './integrations/lucide-react/**' check
```

The fixtures depend on `lucide-react` through `workspace:*`, but import only its public package entry points. The first command builds `lucide-react` before running any consumer checks.

## Benchmark

`benchmark` is not a fixture. It compares two production builds of `lucide-react`: the markup of every icon, exports, bundle size and speed. It fails when the markup differs.

Build the version to compare with in a separate worktree, then pass its package directory:

```sh
git worktree add ../lucide-baseline <commit>
pnpm --dir ../lucide-baseline install
pnpm --dir ../lucide-baseline --filter lucide-react build
pnpm --filter lucide-react build
pnpm --filter @lucide/integration-react-benchmark benchmark --baseline "$PWD/../lucide-baseline/packages/lucide-react"
```

Timings depend on the machine, so only compare numbers from the same run. `benchmark/baseline.json` records `next` at b1d3fc7, from before the Version 2 rendering changes.
