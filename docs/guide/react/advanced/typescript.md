---
title: Typescript - React
description: Learn about the different types exported by the `lucide-react` package and how to use them in your React application.
---
# TypeScript Support

List of exported types from the `lucide-react` package.
These can be used to type your components when using Lucide icons in a TypeScript React project.

## `LucideProps`

Exports all props that can be passed to an icon component and any other SVG attributes, see: [SVG Presentation Attributes on MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/Presentation).

```ts
interface LucideProps {
  size?: number | string;
  color?: string;
  strokeWidth?: number;
  nonScalingStroke?: boolean;
  defaultClass?: string;
  renderShape?: LucideShapeRenderer;
  [key: string]: any; // Any other SVG attributes
}
```

### Using `LucideProps`
You can use the `LucideProps` interface to type your custom icon components or when you need to work with icon props.

```tsx
import { type LucideProps } from 'lucide-react';
import { Camera } from 'lucide-react';

const WrapIcon = (props: LucideProps) => {
  return <Camera {...props} />;
};

export default WrapIcon;
```

## `LucideIcon`

Type for individual icon components.

```ts
type LucideIcon = React.FC<LucideProps>;
```

### Using `LucideIcon`

You can use the `LucideIcon` type when you need to work with icon components directly.

```tsx
import { type LucideIcon } from 'lucide-react';

interface ButtonProps {
  icon: LucideIcon;
  label: string;
}

const IconButton = ({ icon: Icon, label }: ButtonProps) => {
  return (
    <button aria-label={label}>
      <Icon size={16} />
    </button>
  );
};

export default IconButton;
```

## `LucideShapeRenderer`

Type for the `renderShape` prop, which renders a single shape of an icon. See [Animations](./animations.md).

```ts
type LucideShapeRenderer = (shape: LucideShape) => React.ReactElement | null | undefined;
```

`LucideShape` is a union of all shapes. Checking its `tag`, which is a `LucideShapeTag`, narrows its `props` to the `LucideShapeProps` of that shape:

```tsx
import { type LucideShapeRenderer } from 'lucide-react';

const largerCircles: LucideShapeRenderer = ({ tag, props }) => {
  if (tag !== 'circle') return undefined;

  return <circle {...props} r={Number(props.r) + 1} />;
};
```

`LucideShapeTag` lists the elements Lucide draws its icons with. If you pass your own icon data with other elements to `Icon`, `renderShape` also receives those.

## `IconNode`

Type for the raw SVG structure of an icon. This is an array of SVG elements and their attributes to render the icon.
Not commonly used directly in application code. But can be useful for advanced use cases, such as using custom icons or with Lucide Lab.

```ts
type IconNode = [elementName: string, attrs: Record<string, string | number>][];
```

### Using `IconNode`
You can use the `IconNode` type when you need to work with the raw SVG structure of an icon.

```tsx
import { type IconNode, Icon } from 'lucide-react';

const customIcon: IconNode = [
  ['circle', { cx: 12, cy: 12, r: 10 }],
  ['line', { x1: 12, y1: 8, x2: 12, y2: 12 }],
  ['line', { x1: 12, y1: 16, x2: 12, y2: 16 }],
];

const MyCustomIcon = () => {
  return (
    <Icon iconNode={customIcon} size={24} color="blue" />
  );
};

export default MyCustomIcon;
```
