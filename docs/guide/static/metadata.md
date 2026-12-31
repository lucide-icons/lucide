---
title: Icon metadata
description: List Lucide icons and search by name, tag or category with lucide-static.
---

# Icon metadata

Use the JSON files in [`lucide-static`](./getting-started) to build an icon picker without importing every SVG. Both files use the same icon names as keys and contain data from the installed release.

- `tags.json` maps each icon name to its search terms.
- `categories.json` maps each icon name to the categories it belongs to.

If you render icons with another Lucide package, keep both packages on the same version so the names match.

## List and search icons

This Node.js example lists the icon names, then finds icons in the `files` category whose name or tags contain `document`.

```js
import tags from 'lucide-static/tags.json' with { type: 'json' };
import categories from 'lucide-static/categories.json' with { type: 'json' };

const names = Object.keys(tags);

function searchIcons(query, category) {
  const term = query.trim().toLowerCase();
  return names.filter(
    (name) =>
      categories[name].includes(category) &&
      (name.includes(term) || tags[name].some((tag) => tag.includes(term))),
  );
}

console.log(searchIcons('document', 'files'));
```

Pass an empty query to list every icon in a category. For example, `searchIcons('', 'files')` returns all file icons.

For a picker that only needs a subset of icons, run the filter at build time and send just the matching names to the browser.
