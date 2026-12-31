---
title: Animations - React
description: Learn how to animate Lucide icons in React with the renderShape prop, using SVG animation elements or a library such as Motion.
---
# Animations

Every icon has a `renderShape` prop. Lucide calls it once for each shape of the icon, such as a `path` or a `circle`, and renders what you return. Use it to animate, replace, wrap or hide a single shape.

There are two ways to animate a shape:

- **[SVG animation elements](#animate-with-svg-elements)** are built into the browser. They need no library and work in Server Components.
- **[Motion](#animate-with-motion)**, or another animation library, adds springs, gestures and animations that follow your state.

## Animate one shape

This pulses the lens of the camera. The callback returns a new `circle` with an [`<animate>`](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/animate) element inside it. For the body it returns `undefined`, so that stays the original path.

```tsx
import { Camera } from 'lucide-react';

export const PulsingCamera = () => (
  <Camera
    renderShape={({ tag, props }) => {
      if (tag !== 'circle') return undefined;
      return (
        <circle {...props}>
          <animate
            attributeName="r"
            values="3;1.8;3"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
      );
    }}
  />
);
```

## How `renderShape` works

### What it returns

| Return value | Result |
| --- | --- |
| `undefined` | Keeps the original shape |
| `null` | Hides the shape |
| An element | Replaces the shape, in the same position |

### What it receives

| Field | Description |
| --- | --- |
| `tag` | The SVG element, such as `path` or `circle`. Checking it narrows the type of `props`. |
| `index` | The position of the shape in the original SVG, starting at 0. Hiding another shape doesn't change it. |
| `props` | The attributes of the shape, with React names. Includes `vectorEffect` when `nonScalingStroke` is set. |
| `element` | The original element. |

`renderShape` is not called for the `children` of an icon, such as a `<title>`. Props on the icon itself, such as `onClick` and `style`, go to the `<svg>`.

::: warning
Lucide improves its artwork over time. An update can change the number, order or type of the shapes in an icon, so check your animations when you update.
:::

## Animate with SVG elements

Put an animation element inside a shape and the browser animates that shape. `<animate>` changes one attribute, as in the camera above. [`<animateTransform>`](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/animateTransform) rotates, scales or moves the shape.

### Rotate a shape

A rotation takes an angle and the point to rotate around, which is `12 12` for the center of an icon:

```tsx
import { LoaderCircle } from 'lucide-react';

export const Spinner = () => (
  <LoaderCircle
    renderShape={({ tag, props }) => {
      if (tag !== 'path') return undefined;
      return (
        <path {...props}>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 12 12"
            to="360 12 12"
            dur="1s"
            repeatCount="indefinite"
          />
        </path>
      );
    }}
  />
);
```

### Animate shapes in sequence

Use `begin` to delay an animation, and `index` to give each shape its own delay. The first shape of `Wifi` is the dot, and the waves follow from the outside in. This pulses the waves outward and holds the dot still:

```tsx
import { Wifi } from 'lucide-react';

export const PulsingWifi = () => (
  <Wifi
    renderShape={({ tag, props, index }) => {
      if (tag !== 'path' || index === 0) return undefined;
      return (
        <path {...props}>
          <animate
            attributeName="opacity"
            values="1;0.3;1"
            dur="1.2s"
            begin={`${(3 - index) * 0.2}s`}
            repeatCount="indefinite"
          />
        </path>
      );
    }}
  />
);
```

### Wrap a shape

Return `element` inside a `<g>` to keep the original shape and animate the group around it. This moves the lens up and down:

```tsx
import { Camera } from 'lucide-react';

export const BouncingCamera = () => (
  <Camera
    renderShape={(shape) => {
      if (shape.tag !== 'circle') return undefined;
      return (
        <g>
          {shape.element}
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 -2;0 0"
            dur="1s"
            repeatCount="indefinite"
          />
        </g>
      );
    }}
  />
);
```

Lucide creates `element` when you first read it, so check `tag` or `index` before you do. Destructuring `element` in the parameters reads it for every shape.

### Start on click

Set `begin="indefinite"` to keep an animation from starting by itself, then start it with `beginElement()`. This needs a ref and an event handler, so it has to be a Client Component:

```tsx
'use client';

import { useRef } from 'react';
import { Camera } from 'lucide-react';

export function ShutterButton() {
  const shutter = useRef<SVGAnimateElement>(null);

  const handleClick = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    shutter.current?.beginElement();
  };

  return (
    <button
      type="button"
      aria-label="Take photo"
      onClick={handleClick}
    >
      <Camera
        renderShape={({ tag, props }) => {
          if (tag !== 'circle') return undefined;
          return (
            <circle {...props}>
              <animate
                ref={shutter}
                attributeName="r"
                values="3;1.8;3"
                dur="0.4s"
                begin="indefinite"
              />
            </circle>
          );
        }}
      />
    </button>
  );
}
```

### Reduced motion

Some people get ill from motion. SVG animation elements ignore the reduced motion setting, and CSS can't pause them, so you have to handle it yourself:

- When an event starts the animation, check `prefers-reduced-motion` first, as in the example above.
- When the animation starts by itself, show the original icon instead. In a Server Component, render both icons and hide one with a `prefers-reduced-motion` media query.

The looping examples on this page leave this out to stay short.

## Animate with Motion

[Motion](https://motion.dev) has a component for every SVG element, such as `motion.circle`. Return one from `renderShape` and spread `props` into it. Lucide doesn't depend on Motion, so install it yourself.

This closes the shutter once, when the icon appears. `useReducedMotion` returns `true` for people who prefer reduced motion. Check it in your own animations too:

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

### Draw any icon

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

### Sequence with variants

This is the `Wifi` pulse from above. The `custom` prop passes each wave its distance from the dot:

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

### Animate the whole icon

You don't need `renderShape` for this. Icons forward their ref, so Motion can animate the `<svg>` itself:

```tsx
'use client';

import { Camera } from 'lucide-react';
import { motion } from 'motion/react';

const MotionCamera = motion.create(Camera, { type: 'svg' });

export const TiltingCamera = () => <MotionCamera animate={{ rotate: 12 }} />;
```

## React Server Components

Icons and `renderShape` callbacks work in Server Components, and so do the SVG animation elements.

Add `'use client'` when the callback uses Motion, state, refs or events. Define the callback in that same Client Component, because a Server Component can't pass functions to a Client Component.
