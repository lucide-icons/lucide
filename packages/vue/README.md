<p align="center">
  <a href="https://github.com/lucide-icons/lucide">
    <img src="https://lucide.dev/package-logos/lucide-vue.svg" alt="Lucide icon library for Vue applications." width="540">
  </a>
</p>

<p align="center">
Lucide icon library for Vue applications.
</p>

<div align="center">

  [![npm](https://img.shields.io/npm/v/@lucide/vue?color=blue)](https://www.npmjs.com/package/@lucide/vue)
  ![NPM Downloads](https://img.shields.io/npm/dw/@lucide/vue)
  [![License](https://img.shields.io/badge/license-ISC-green)](https://lucide.dev/license)
</div>

<p align="center">
  <a href="https://lucide.dev/guide/">About</a>
  ·
  <a href="https://lucide.dev/icons/">Icons</a>
  ·
  <a href="https://lucide.dev/guide/vue">Documentation</a>
  ·
  <a href="https://lucide.dev/license">License</a>
</p>

# Lucide Vue

Implementation of the lucide icon library for Vue applications.

## Installation

```sh
pnpm add @lucide/vue
```

```sh
npm install @lucide/vue
```

```sh
yarn add @lucide/vue
```

```sh
bun add @lucide/vue
```

## Vue 3.6 Vapor Mode (experimental)

In a browser app using `createVaporApp()`, import icons from `@lucide/vue/experimental/vapor`.
Built-in icons ship as precompiled JavaScript with static SVG shapes. You don't
need `vaporInteropPlugin` or an extra compiler for Lucide. The entry is built
and tested with Vue `3.6.0-rc.21`. Native Node imports of the same subpath use
Lucide's VDOM components for server rendering because Vue's Node build does not
include the Vapor runtime.

For icon data supplied at runtime, import `Icon` or `createLucideIcon` from the
same entry. These accept a flat list of Lucide shapes: `path`, `line`, `polygon`,
`polyline`, `circle`, `ellipse`, and `rect`. They don't render arbitrary SVG tags
or nested groups. Named imports such as `Search` don't need the dynamic renderer.

```vue
<script setup vapor>
import { Search } from '@lucide/vue/experimental/vapor';
</script>

<template>
  <Search :size="32" color="currentColor" aria-label="Search" />
</template>
```

Keep using `@lucide/vue` for VDOM components. In an entirely Vapor app you can
keep existing imports by adding an exact-match Vite `resolve.alias` entry:
`{ find: /^@lucide\/vue$/, replacement: '@lucide/vue/experimental/vapor' }`. Use the subpath
explicitly if you mix renderers or need the Vapor-specific TypeScript types.

As with the VDOM icons, slot content alone does not remove `aria-hidden`. Use
`aria-label` or `aria-labelledby` for meaningful icons. Vue 3.6 RC compiles a
bare `<title>` in the caller's slot in the HTML namespace, so don't rely on it
for a native SVG tooltip.

## Documentation

For full documentation, visit [lucide.dev](https://lucide.dev/guide/packages/lucide-vue)

## Community

Join the [Discord server](https://discord.gg/EH6nSts) to chat with the maintainers and other users.

## License

Lucide is licensed under the ISC license. See [LICENSE](https://lucide.dev/license).

[//]: <> (Sponsors)

## Sponsors

<a href="https://vercel.com?utm_source=lucide&utm_campaign=oss">
  <img src="https://lucide.dev/vercel.svg" alt="Powered by Vercel" width="200" />
</a>

[//]: <> (Sponsor tiers start)

### Bronze 🥉

<a href="https://about.sourcegraph.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://lucide.dev/sponsors/dark/sourcegraph.svg" /><img src="https://lucide.dev/sponsors/sourcegraph.svg" height="48" alt="Sourcegraph – Understand, fix, and automate across your codebase with Sourcegraph's code intelligence platform" /></picture></a>
&nbsp;&nbsp;
<a href="https://opencollective.com/zephyr-cloud"><picture><source media="(prefers-color-scheme: dark)" srcset="https://lucide.dev/sponsors/dark/zephyr-cloud.svg" /><img src="https://lucide.dev/sponsors/zephyr-cloud.svg" height="48" alt="Zephyr Cloud" /></picture></a>

[//]: <> (Sponsor tiers end)

### Other contributors 💸

You can find all our past and non-recurring financial contributors at [our Open Collective page](https://opencollective.com/lucide-icons).
