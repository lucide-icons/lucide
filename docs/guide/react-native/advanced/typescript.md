---
title: TypeScript - React Native
description: Learn about the different types exported by the `lucide-react-native` package and how to use them in your React Native application.
---

# TypeScript Support

List of exported types from the `lucide-react-native` package.
These can be used to type your components when using Lucide icons in a TypeScript React Native project.

## `LucideProps`

Exports all props that can be passed to an icon component and SVG props supported by [react-native-svg](https://github.com/software-mansion/react-native-svg).

```ts
interface LucideProps {
  size?: number | string;
  color?: string;
  strokeWidth?: number;
  nonScalingStroke?: boolean;
  /**
   * @deprecated
   */
  absoluteStrokeWidth?: boolean;
  [key: string]: any; // Any other SVG props, supported by react-native-svg
}
```

### Using `LucideProps`

You can use the `LucideProps` interface to type your custom icon components or when you need to work with icon props.

```tsx
import { Camera, type LucideProps } from 'lucide-react-native';

const WrapIcon = (props: LucideProps) => {
  return <Camera {...props} />;
};

export default WrapIcon;
```

## `LucideIcon`

`LucideIcon` is the type of an individual icon component. In React Native, it is defined as `ForwardRefExoticComponent<LucideProps>`.

### Using `LucideIcon`

You can use the `LucideIcon` type when you need to work with icon components directly.

```tsx
import { Pressable } from 'react-native';
import { type LucideIcon } from 'lucide-react-native';

interface ButtonProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}

const IconButton = ({ icon: Icon, label, onPress }: ButtonProps) => {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      <Icon size={16} />
    </Pressable>
  );
};

export default IconButton;
```

## `IconNode`

Type for the raw SVG structure of an icon. This is an array of SVG elements and their attributes to render the icon.
Not commonly used directly in application code. But can be useful for advanced use cases, such as using custom icons or with Lucide Lab.

```ts
type IconNode = [elementName: string, attrs: Record<string, string | number>][];
```

### Using `IconNode`

You can use the `IconNode` type when you need to work with the raw SVG structure of an icon.

```tsx
import { type IconNode, Icon } from 'lucide-react-native';

const customIcon: IconNode = [
  ['circle', { cx: 12, cy: 12, r: 10 }],
  ['line', { x1: 12, y1: 8, x2: 12, y2: 12 }],
  ['line', { x1: 12, y1: 16, x2: 12, y2: 16 }],
];

const MyCustomIcon = () => {
  return (
    <Icon
      iconNode={customIcon}
      size={24}
      color="blue"
    />
  );
};

export default MyCustomIcon;
```
