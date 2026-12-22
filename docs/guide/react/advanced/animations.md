---
title: Animations - React
description: Learn how to animate Lucide icons in React with the renderShape prop, one shape at a time or as a whole.
---
# Animations

Every icon has a `renderShape` prop. Lucide calls it once for each shape of the icon, such as a `path` or a `circle`, and renders what you return. Use it to animate, replace, wrap or hide a single shape.

The examples on this page use [Motion](https://motion.dev). Lucide doesn't depend on it, so install it yourself or use another library.

## Animate one shape

This animates the lens of the camera. The body returns `undefined`, so it stays the original path.

```tsx
'use client';

import { Camera } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

export function ShutterIcon() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <Camera />;

  return (
    <Camera
      renderShape={({ tag, props }) => {
        if (tag !== 'circle') return undefined;
        return (
          <motion.circle
            {...props}
            animate={{ scale: [1, 0.6, 1] }}
            transition={{ duration: 0.4 }}
          />
        );
      }}
    />
  );
}
```

Some people get ill from motion. Check `useReducedMotion`, as above, in your own animations too. The other examples leave it out to stay short.

## What `renderShape` returns

| Return value | Result |
| --- | --- |
| `undefined` | Keeps the original shape |
| `null` | Hides the shape |
| An element | Replaces the shape, in the same position |

## What `renderShape` receives

| Field | Description |
| --- | --- |
| `tag` | The SVG element, such as `path` or `circle`. Checking it narrows the type of `props`. |
| `index` | The position of the shape in the original SVG, starting at 0. Hiding another shape doesn't change it. |
| `props` | The attributes of the shape, with React names. Includes `vectorEffect` when `nonScalingStroke` is set. |
| `element` | The original element. |

::: warning
Lucide improves its artwork over time. An update can change the number, order or type of the shapes in an icon, so check your animations when you update.
:::

`renderShape` is not called for the `children` of an icon, such as a `<title>`. Props on the icon itself, such as `onClick` and `style`, go to the `<svg>`.

## Wrap a shape

Return `element` inside another element to keep the original shape and animate around it. This moves every shape in its own group:

```tsx
<Camera renderShape={(shape) => <motion.g animate={{ y: [0, -2, 0] }}>{shape.element}</motion.g>} />
```

Lucide creates `element` when you first read it. To wrap only some shapes, check `tag` or `index` first. Destructuring `element` in the parameters reads it for every shape.

```tsx
<Camera
  renderShape={(shape) => {
    if (shape.tag !== 'circle') return undefined;
    return <motion.g animate={{ y: [0, -2, 0] }}>{shape.element}</motion.g>;
  }}
/>
```

## Draw any icon

A renderer that doesn't look for a specific shape works for every icon. This one draws the strokes one after another:

```tsx
'use client';

import type { ElementType } from 'react';
import { PenTool, type LucideShapeRenderer } from 'lucide-react';
import { motion } from 'motion/react';

const drawShape: LucideShapeRenderer = ({ tag, props, index }) => {
  const MotionShape = motion[tag] as ElementType;

  return (
    <MotionShape
      {...props}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
    />
  );
};

export const DrawnPenTool = () => <PenTool renderShape={drawShape} />;
```

## Animate shapes in sequence

The first shape of `Wifi` is the dot, and the waves follow from the outside in. This pulses the waves outward and holds the dot still:

```tsx
'use client';

import { Wifi } from 'lucide-react';
import { motion, type Variants } from 'motion/react';

const wave: Variants = {
  pulse: (distance: number) => ({
    opacity: [1, 0.3, 1],
    transition: { duration: 1.2, delay: distance * 0.2, repeat: Infinity },
  }),
};

export const PulsingWifi = () => (
  <Wifi
    renderShape={({ tag, props, index }) => {
      if (tag !== 'path' || index === 0) return undefined;
      return (
        <motion.path
          {...props}
          variants={wave}
          custom={3 - index}
          animate="pulse"
        />
      );
    }}
  />
);
```

## Animate the whole icon

You don't need `renderShape` for this. Icons forward their ref, so Motion can animate the `<svg>` itself:

```tsx
'use client';

import { Camera } from 'lucide-react';
import { motion } from 'motion/react';

const MotionCamera = motion.create(Camera, { type: 'svg' });

export const TiltingCamera = () => <MotionCamera animate={{ rotate: 12 }} />;
```

## React Server Components

Icons render in Server Components, and so does a `renderShape` callback that is defined there. A Server Component can't pass a function to a Client Component, so define the callback inside the Client Component when it uses Motion, state or events. That is why the examples start with `'use client'`.
