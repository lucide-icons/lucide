---
title: Size the Lucide icon font
description: Set the size of Lucide font icons with CSS or Tailwind CSS utilities.
---

# Size the font

Font icons inherit their size from the surrounding text. To set a specific size, add a `font-size` rule after the Lucide stylesheet.

```css
.icon-house {
  font-size: 24px;
}
```

## Tailwind CSS v4

If utilities like `text-2xl` have no effect, check how you import the Lucide stylesheet. An unlayered `font-size: inherit` rule takes precedence over Tailwind's layered utilities.

Import the Lucide stylesheet once, in Tailwind's `components` layer. Replace any existing unlayered import or stylesheet link.

```css
@import 'tailwindcss';
@import 'lucide-static/font/lucide.css' layer(components);
```

The `utilities` layer now takes precedence, so you can set the icon size directly on the element.

```html
<i
  class="icon-house text-2xl"
  aria-hidden="true"
></i>
```
