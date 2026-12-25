---
title: Using custom icons
description: Learn how to bring your own Lucide-style SVG icons into your application.
---

# Using custom icons

If an icon is too specific for the main Lucide library, or is not available in a released package yet, you can keep a custom icon in your own project. You do not need to submit it to Lucide or wait for a new release.

## Prepare your SVG

1. Design your icon using the [Lucide design specification](../contribute/icons/specification) and [SVG conventions](../contribute/icons/code-conventions).
2. Open [Lucide Studio](https://studio.lucide.dev/edit) and select **File > Load SVG from disk** to import your SVG. You can also edit the SVG directly in the **Source** tab.
3. Optionally select **Tidy** to optimize your SVG. Check the preview at different sizes.

Only import artwork that you have permission to use in your project.

## Use the icon in React

In Lucide Studio, switch to the **Code** tab. It shows a React component created with `createLucideIcon` from `lucide-react`. Copy the code into a local file in your project, for example `src/icons/ProjectMarker.js`, and adjust the export and icon name as needed.

The following example illustrates the generated code format:

```js
// src/icons/ProjectMarker.js
import { createLucideIcon } from 'lucide-react';

export const ProjectMarker = createLucideIcon('project-marker', [
  ['rect', { x: 3, y: 3, width: 18, height: 18, rx: 2, key: 'frame' }],
  ['path', { d: 'M8 8h8M8 12h4M8 16h8', key: 'lines' }],
]);
```

Import your component from your local file, not from `lucide-react` or `@lucide/lab`:

```jsx
// src/App.jsx
import { ProjectMarker } from './icons/ProjectMarker';

export default function App() {
  return (
    <button>
      <ProjectMarker size={20} strokeWidth={2} aria-hidden="true" />
      Open project
    </button>
  );
}
```

The local icon supports regular Lucide styling props such as `size`, `color`, and `strokeWidth`. Keep the source file with your application so the icon remains available without an external icon download. The installation command displayed by Studio is optional; copying the component code is sufficient if you already have `lucide-react` installed.

## Use the icon in other frameworks

You can download the SVG from Studio using **File > Download as SVG** and keep it as a local asset or inline it in your application. For packages that support external icon data, their Lucide Lab guides also describe the package-specific icon component and data format:

- [Vanilla JavaScript](../guide/lucide/advanced/with-lucide-lab)
- [Angular](../guide/angular/advanced/with-lucide-lab)
- [Astro](../guide/astro/advanced/with-lucide-lab)
- [Hono](../guide/hono/advanced/with-lucide-lab)
- [Preact](../guide/preact/advanced/with-lucide-lab)
- [React](../guide/react/advanced/with-lucide-lab)
- [React Native](../guide/react-native/advanced/with-lucide-lab)
- [Solid](../guide/solid/advanced/with-lucide-lab)
- [Svelte](../guide/svelte/advanced/with-lucide-lab)
- [Vue](../guide/vue/advanced/with-lucide-lab)

Follow the [accessibility guide](./accessibility) when deciding whether your custom icon needs an accessible label or should be hidden from assistive technology.
