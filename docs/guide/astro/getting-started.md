---
title: Getting started - Astro
description: This guide will help you get started with Lucide in an Astro 7 project or a Vite app that uses the Astro Vite plugin.
---

<script setup>
import OverviewLink from '../../.vitepress/theme/components/base/OverviewLink.vue'
import OverviewLinkGrid from '../../.vitepress/theme/components/base/OverviewLinkGrid.vue'
import { astroSidebar } from '../../.vitepress/sidebar/astro'
</script>

# Getting started

This guide will help you get started with Lucide in your Astro 7 project.
Make sure you have an Astro project set up. If you don't have one yet, create one with the [Astro CLI](https://docs.astro.build/en/install-and-setup/).

## Installation

::: code-group

```sh [pnpm]
pnpm add @lucide/astro
```

```sh [yarn]
yarn add @lucide/astro
```

```sh [npm]
npm install @lucide/astro
```

```sh [bun]
bun add @lucide/astro
```

:::

## Importing your first icon

Lucide is built with ES Modules, so it's completely tree-shakable.

Each icon can be imported as an Astro component, which renders an inline SVG element. This way, only the icons that are imported into your project are included in the final bundle. The rest of the icons are tree-shaken away.

```astro
---
import { Camera } from '@lucide/astro';
---

<Camera />
```

## Props

To customize the appearance of an icon, you can use the following props:

| name               | type      | default      |
| ------------------ | --------- | ------------ |
| `size`             | _number_  | 24           |
| `color`            | _string_  | currentColor |
| `stroke-width`     | _number_  | 2            |
| `nonScalingStroke` | _boolean_ | false        |
| `default-class`    | _string_  | lucide-icon  |

Because icons render as SVG elements, all standard SVG attributes can also be applied as props. See the list of SVG Presentation Attributes on [MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/Presentation).

```astro
---
import { Camera } from '@lucide/astro';
---

<Camera color="#ff3e98" size={48} stroke-width={1} />
```

More examples and details how to use props, continue the guide:

<OverviewLinkGrid>
  <OverviewLink v-for="item in astroSidebar[1].items" :key="item.link" :href="item.link" :title="item.text" :desc="item.desc"/>
</OverviewLinkGrid>

## Vite

`@lucide/astro` also works in a Vite app that is not an Astro project. Install the runtime and the Vite plugin as well:

::: code-group

```sh [pnpm]
pnpm add @lucide/astro @astrojs/runtime @astrojs/vite-plugin-astro
```

```sh [yarn]
yarn add @lucide/astro @astrojs/runtime @astrojs/vite-plugin-astro
```

```sh [npm]
npm install @lucide/astro @astrojs/runtime @astrojs/vite-plugin-astro
```

```sh [bun]
bun add @lucide/astro @astrojs/runtime @astrojs/vite-plugin-astro
```

:::

Add the plugin as described in the [Astro Vite plugin](https://docs.astro.build/en/reference/vite-plugin-astro/) guide. In `.astro` files, use icons the same way as in [Importing your first icon](#importing-your-first-icon).
