---
title: Global Styling - React
description: Learn how to style all Lucide icons globally in your React application using CSS or global props.
---
<script setup>
import Sandpack from '~/.vitepress/theme/components/editors/Sandpack.vue';
</script>

# Global Styling

Adjusting icons can be done by using [color](../basics/color.md), [size](../basics/sizing.md) and [stroke width](../basics/stroke-width.md).
To style all icons globally, you can either use CSS, or set global props.

We recommend using CSS for global styling, as it is the most straightforward way to achieve this.
But using CSS prevents you from using props like `size`, `color` and `strokeWidth` on individual icons, since CSS specificity will override these props, to be able to use the props on individual ones you need to use `setLucideProps`.

## Global props

Lucide React provides a function called `setLucideProps` that sets default props for all Lucide icons in your application.
This is useful if you want all icons to share the same size, color, or stroke width by default.

### Setting global defaults

Call `setLucideProps` once in your main entry file, before your application renders.

```tsx
import { setLucideProps, Home } from 'lucide-react';

setLucideProps({
  color: 'red',
  size: 48,
  strokeWidth: 2,
});

const App = () => <Home />;
```

This will apply the `color`, `size` and `strokeWidth` props to all icons. You can also set `nonScalingStroke`, `className` and `defaultClass`.

Props that are passed to an icon override the global props.

```tsx
<Home size={24} />
```

::: warning
The global props are read when an icon renders. Icons that are already on the page keep their values until they render again. Every call replaces the previous values, so `setLucideProps({})` resets them.
:::

### React Server Components

Icons don't use React context or state, so they render in Server Components without a `'use client'` directive.

The server and the browser each have their own global props. Put the call in one file, and import that file both in your root layout and in a Client Component that is loaded on every page:

```ts [lucideDefaults.ts]
import { setLucideProps } from 'lucide-react';

setLucideProps({ size: 32, strokeWidth: 1.5 });
```

All requests on a server share the global props. Use props or CSS variables for styling that depends on the request, such as the theme of a user.

## Style by using CSS
Styling icons is easy to accomplish using CSS.

Every icon has a class attribute applied called `lucide`. This class name can be used in the CSS file to target all icons that are being used within the app.

- The **color** of the icons can be changed using the [`color`](https://developer.mozilla.org/en-US/docs/Web/CSS/color) CSS property.
- The **size** of the icons can be changed using [`width`](https://developer.mozilla.org/en-US/docs/Web/CSS/width) and [`height`](https://developer.mozilla.org/en-US/docs/Web/CSS/height) CSS properties.
- The **stroke width** of the icons can be changed using the [`stroke-width`](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/stroke-width) CSS property.

::: sandpack {template=react editorHeight=300 dependencies="lucide-react"}

```css icon.css [active]
.lucide {
  /* Change this! */
  color: #ffadff;
  width: 56px;
  height: 56px;
  stroke-width: 1px;
}

.app {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  grid-template-rows: 1fr 1fr 1fr;
  gap: 6px;
}
```

```jsx App.js
import {
  CakeSlice,
  Candy,
  Apple,
  Cookie,
  Martini,
  IceCream2,
  Sandwich,
  Wine,
  Dessert,
} from "lucide-react";
import "./icon.css";

function App() {
  return (
    <div className="app">
      <CakeSlice />
      <Candy />
      <Apple />
      <Cookie />
      <Martini />
      <IceCream2 />
      <Sandwich />
      <Wine />
      <Dessert />
    </div>
  );
}

export default App;
```

:::

### Non-scaling strokes

For global non-scaling stroke width styling the `vector-effect: non-scaling-stroke` CSS property can be applied to the children. This will keep the stroke-width the same size no matter the size of the icon. See [non-scaling strokes](../basics/stroke-width.md#non-scaling-strokes) for more info.

::: sandpack {template=react editorHeight=300 dependencies="lucide-react"}

```css icon.css [active]
.lucide {
  width: 48px;
  height: 48px;
  stroke-width: 1.5;
}

.lucide * {
  vector-effect: non-scaling-stroke;
}

.app {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  grid-template-rows: 1fr 1fr 1fr;
  gap: 6px;
}

```

```jsx App.js
import {
  TentTree,
  Caravan,
  FlameKindling,
  MountainSnow,
  Trees,
  Axe,
  Map,
  CloudMoon,
  Sparkles,
} from "lucide-react";
import "./icon.css";

function App() {
  return (
    <div className="app">
      <TentTree />
      <Caravan />
      <FlameKindling />
      <MountainSnow />
      <Trees />
      <Axe />
      <Map />
      <CloudMoon />
      <Sparkles />
    </div>
  );
}

export default App;
```

:::
