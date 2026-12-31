---
title: Dynamic Icon Component - React
description: Learn how to use the DynamicIcon component to load icons dynamically by name in your React application, and understand the caveats of using this approach.
---
# Dynamic Icon Component

It is possible to use one generic icon component to load icons. But it is not recommended, since it is importing all icons during the build. See [Caveats](#caveats).

`DynamicIcon` is useful for applications that want to show icons dynamically by icon name. For example, when using a content management system where icon names are stored in a database.

For static use cases, it is recommended to import the icons directly.

The same props can be passed to adjust the icon appearance. The `name` prop is required to load the correct icon.

```jsx
import { DynamicIcon } from 'lucide-react/dynamic';

const App = () => (
  <DynamicIcon name="camera" color="red" size={48} />
);
```

## Fallback

Use the `fallback` prop to render a placeholder while the icon is loading. The fallback is also rendered when the icon cannot be loaded, for example when the name is unknown.

```jsx
const Placeholder = () => <span>Loading...</span>;

const App = () => (
  <DynamicIcon name="camera" fallback={Placeholder} />
);
```

## Handling load errors

When an icon cannot be loaded, the error is logged with `console.error`, whether or not a `fallback` is provided. This covers both an unknown icon name and a failed import of a valid name.

Pass `onLoadError` to handle the error yourself instead of logging it. A no-op function silences the message.

```jsx
const App = () => (
  <DynamicIcon
    name="camera"
    fallback={Placeholder}
    onLoadError={(error) => {
      // Report the error, or leave this empty to silence it.
    }}
  />
);
```

<hr>

::: info Caveats

- All icons are imported during build time, which increases build time.
- The bundler will create a separate module for each icon, which can increase the number of network requests.
- You can encounter flashing when loading the icon, since the icon is loaded dynamically.
- When using server-side rendering, you need to make sure that the icon is available during the initial render.
:::
