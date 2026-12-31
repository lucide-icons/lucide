---
title: Version 2 🚧
description: Lucide Version 2 is in development. This page tracks what is changing in each package and how to upgrade from Version 1.
---
<script setup>
import OverviewLink from '../.vitepress/theme/components/base/OverviewLink.vue'
import OverviewLinkGrid from '../.vitepress/theme/components/base/OverviewLinkGrid.vue'
</script>

<!-- TODO: add a header image, like docs/images/version-1.svg on the Version 1 page -->

# Lucide Version 2

::: warning Work in progress
Lucide Version 2 is still in development. The changes listed here are planned and can still change before the release.
:::

<!-- TODO: intro text for the release -->

## What's New in Version 2? TLDR;

- Sprite mode for the `lucide` package.
- New `setLucideProps` replaces the context providers in `lucide-react`.
- `createLucideIcon` is removed from `lucide-react` and `@lucide/vue`.
- The deprecated `absoluteStrokeWidth` prop is removed from all framework packages.
- Animations in `lucide-react`.
- New `defaultClass` prop to replace the default `lucide` class on icons.
- Many bug fixes and improvements.

## Upgrading to Version 2

<!-- TODO: link the other migration guides per framework once they exist, like the Version 1 page does -->

<OverviewLinkGrid>
  <OverviewLink href="/guide/react/migration-v2" title="Lucide for React Migration" />
</OverviewLinkGrid>

Migration guides for the other frameworks will be added here before the release.

## Changes per package

### All framework packages

- New `defaultClass` prop that replaces the default `lucide` class on icons. You can also set it globally, for example with `setLucideProps`. Every icon still gets its `lucide-<icon-name>` class. This is available in `lucide`, `lucide-react`, `lucide-react-native`, `lucide-preact`, `@lucide/vue`, `@lucide/svelte`, `lucide-solid`, `@lucide/solid`, `@lucide/angular`, `@lucide/astro` and `@lucide/hono`.
- The deprecated `absoluteStrokeWidth` prop is removed ([#5193](https://github.com/lucide-icons/lucide/pull/5193)). This affects `lucide-react`, `lucide-react-native`, `lucide-preact`, `@lucide/vue`, `@lucide/svelte`, `lucide-solid`, `@lucide/solid`, `@lucide/angular`, `@lucide/astro` and `@lucide/icons`.

### `lucide`

- Fix the export name of the `infinity` icon so it follows the same naming as the other icons, with its suffix.
- Uses the new `IconData` structure.
- Props set on an icon now override global props.
- New sprite mode.

### `lucide-react`

- `LucideProvider` is removed in favor of `setLucideProps`, which sets default props for all icons. Dynamic styling through a provider is no longer needed. See [Global Styling](./react/advanced/global-styling.md).
- Each icon is its own component that renders its shapes in one pass, instead of passing an icon node through `createLucideIcon` and `Icon`. This renders one component per icon instead of two. See the [measurements](./react/migration-v2.md#bundle-size-and-performance).
- Icons no longer use React context, so they render in Server Components without a client boundary.
- `createLucideIcon` is removed. Use `Icon` for custom icons.
- The `__iconData` and `__iconNode` exports of the icon files are removed. Use `@lucide/icons` for icon data.
- The files behind `lucide-react/dynamic` and `lucide-react/dynamicIconImports` moved to `dist`. The import paths stay the same, but your tools need to support the `exports` field of `package.json`. See the [migration guide](./react/migration-v2.md#dynamic-imports-need-exports-support).
- Support for animations: the new `renderShape` prop animates, replaces, wraps or hides a single shape of an icon. See [Animations](./react/advanced/animations.md).

### `@lucide/vue`

- `createLucideIcon` is removed.
- Investigating support for Vue Vapor mode.

### `lucide-preact`

<!-- TODO: changes -->
No changes listed yet.

### `lucide-react-native`

<!-- TODO: changes -->
No changes listed yet.

### `@lucide/angular`

<!-- TODO: changes -->
No changes listed yet.

### `@lucide/svelte`

<!-- TODO: changes -->
No changes listed yet.

### `lucide-solid`

<!-- TODO: changes -->
No changes listed yet.

### `@lucide/solid`

- The `class` prop on icons, `Icon` and `LucideProvider` now accepts Solid 2 class values, such as objects (`{ 'rotate-180': isOpen() }`) and arrays, not only strings ([#5374](https://github.com/lucide-icons/lucide/issues/5374)).

### `@lucide/astro`

<!-- TODO: changes -->
No changes listed yet.

### `@lucide/hono`

<!-- TODO: changes -->
No changes listed yet.

### `lucide-static`

<!-- TODO: changes -->
No changes listed yet.

### `@lucide/icons`

<!-- TODO: changes -->
No changes listed yet.

### `@lucide/lab`

<!-- TODO: changes -->
No changes listed yet.
