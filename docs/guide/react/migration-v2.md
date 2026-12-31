---
title: Migration from v1 - React
description: Learn how to migrate from v1 to v2 of lucide-react, and what the new rendering means for bundle size and performance.
---
# Migration from v1

::: warning Work in progress
Lucide Version 2 is still in development. This guide can still change before the release.
:::

Icons you import by name keep working and render the same SVG as before. You only need to change code that uses one of these:

| Removed | Use instead |
| --- | --- |
| `LucideProvider`, `useLucideContext` | [`setLucideProps`](#lucideprovider-is-replaced-by-setlucideprops) |
| `createLucideIcon` | [`Icon`](#createlucideicon-is-replaced-by-icon) |
| `__iconData`, `__iconNode` | [`@lucide/icons`](#icon-data-moved-to-lucide-icons) |
| `absoluteStrokeWidth` | [`nonScalingStroke`](./basics/stroke-width.md#non-scaling-strokes) |

## `LucideProvider` is replaced by `setLucideProps`

Call `setLucideProps` once, before your application renders:

::: code-group

```tsx [v1]
import { LucideProvider, House } from 'lucide-react';

const App = () => (
  <LucideProvider color="red" size={48}>
    <House />
  </LucideProvider>
);
```

```tsx [v2]
import { setLucideProps, House } from 'lucide-react';

setLucideProps({ color: 'red', size: 48 });

const App = () => <House />;
```

:::

It differs from the provider in three ways:

- It applies to the whole application. For a different style in one part of the page, use props or [CSS](./advanced/global-styling.md#style-by-using-css).
- Calling it again doesn't render icons again. They use the new values the next time they render.
- On a server, all requests share the values. Use props or CSS variables for styling that depends on the request, such as a theme.

If you render on the server, set the same values on the server and in the browser. See [Global Styling](./advanced/global-styling.md#react-server-components).

## `createLucideIcon` is replaced by `Icon`

Pass your icon data to `Icon`:

```tsx
import { createLucideIcon } from 'lucide-react'; // [!code --]
import { forwardRef } from 'react'; // [!code ++]
import { Icon, type LucideProps } from 'lucide-react'; // [!code ++]

const Smile = createLucideIcon('smile', smileNode); // [!code --]
const Smile = forwardRef<SVGSVGElement, LucideProps>((props, ref) => ( // [!code ++]
  <Icon ref={ref} icon={{ name: 'smile', node: smileNode }} {...props} /> // [!code ++]
)); // [!code ++]
```

`<Icon iconNode={smileNode} />` also still works. It leaves out the `lucide-smile` class name.

## Icon data moved to `@lucide/icons`

Icon files only export their component. Import the data of an icon from `@lucide/icons`:

```tsx
import { __iconNode } from 'lucide-react/dist/esm/icons/camera.mjs'; // [!code --]
import { Camera } from '@lucide/icons'; // [!code ++]
import { Icon } from 'lucide-react';

const App = () => <Icon icon={Camera} />;
```

`Camera.node` holds what `__iconNode` did.

## Dynamic imports need `exports` support

`lucide-react/dynamic` and `lucide-react/dynamicIconImports` keep their import paths, but their files moved from the package root to `dist`. They now resolve only through the `exports` field in `package.json`.

Current bundlers and Node.js support this. In TypeScript, set `moduleResolution` to `bundler`, `node16` or `nodenext`. The older `node` (`node10`) setting ignores `exports` and no longer finds these two entries.

## New in v2

- `renderShape` animates, replaces, wraps or hides a single shape of an icon. See [Animations](./advanced/animations.md).
- Icons render in Server Components without shipping JavaScript to the browser. `DynamicIcon` is still a Client Component.

## Bundle size and performance

Each icon is now one component that renders its shapes in one pass. In v1 every icon rendered a second component, which first built a new icon node.

### Size

A bundle of icons imported from `lucide-react`, without React, in bytes:

| Icons | v1 minified | v2 minified | v1 gzipped | v2 gzipped |
| --- | ---: | ---: | ---: | ---: |
| 1 | 3,433 | 2,018 | 1,729 | 1,116 |
| 10 | 6,245 | 5,978 | 2,755 | 2,073 |
| 100 | 35,880 | 46,826 | 12,360 | 11,166 |

With many icons the minified size grows, because every icon has its own component code. That code is nearly the same in each icon, so it compresses well.

In a Next.js page with 10 icons, the gzipped JavaScript for the browser went from 1,202 to 0 bytes when a Server Component renders them, and from 2,833 to 2,139 bytes when a Client Component does. The server-rendered page has a larger React Server Components payload, 8,546 instead of 6,858 bytes before compression, because it contains the rendered shapes.

### Rendering

The time to render 1,000 icons:

| | First render in the browser | Rerender in the browser | Render on the server | Memory allocated per icon on the server |
| --- | ---: | ---: | ---: | ---: |
| v1 | 4.5 ms | 2.2 ms | 2.64 ms | 16.2 kB |
| v2 | 3.4 ms | 1.4 ms | 1.80 ms | 10.7 kB |
| v2, `renderShape` returns `undefined` | 3.6 ms | 1.6 ms | 2.00 ms | 11.5 kB |
| v2, `renderShape` returns `null` | 1.8 ms | 0.8 ms | 1.16 ms | 6.9 kB |
| v2, `renderShape` replaces every shape | 3.9 ms | 1.8 ms | 2.01 ms | 12.5 kB |
| v2, `renderShape` wraps every shape in a `<g>` | 4.8 ms | 2.4 ms | 2.40 ms | 13.8 kB |

Wrapping every shape takes longer than v1 in the browser, since it doubles the number of elements in the icon.

Creating the shapes of an icon, without rendering them, takes 188 ns. That is about the same as writing out each `createElement` call (197 ns), so the loop itself has no measurable cost. A callback that keeps every shape brings it to 393 ns. Hiding every shape without reading `element` takes 215 ns, and would take 359 ns if Lucide always created the original.

### Import time in Node.js

| Import | v1 | v2 |
| --- | ---: | ---: |
| `lucide-react` | 47 ms | 50 ms |
| `lucide-react/icons/camera` | 2.1 ms | 1.4 ms |
| `lucide-react/dist/esm/lucide-react.mjs` | 137 ms | 221 ms |

The last row loads every icon as a separate file, and each file now has three imports instead of one. Node.js uses the first row unless you import that file by its path. Bundlers only do this work while they build.

### How this was measured

Both are production builds of the `next` branch: "v1" is the last commit with the old rendering (`b1d3fc7bd`), and "v2" is the new rendering. They ran on an Apple M5 Pro with Node.js 24.21, React 19.3.1 and Chromium 156. The render tests use 100 different icons, 10 times each. The times are medians over several separate processes or pages. The bundles were made with esbuild and the Next.js pages with Next.js 16.4.5. Your numbers will differ, so compare the rows, not the exact times.
