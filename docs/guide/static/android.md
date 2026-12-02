---
description: Use Lucide SVG icons on Android with Jetpack Compose.
---

# Android & Jetpack Compose

Lucide does not ship an Android package yet. The individual SVG files are still a good fit for Android: every icon is a 24×24 SVG drawn with a 2px stroke, and Android's `VectorDrawable` and Compose support that geometry directly.

If you prefer a pre-generated Compose implementation, the [Composables Lucide icon library](https://composables.com/icons/icon-libraries/lucide) provides Lucide icons as Compose `ImageVector` Kotlin, Android `VectorDrawable` XML, and SVG (ISC licensed). Lucide's docs also list other community implementations on the [packages page](/packages).

This guide shows two ways to use the SVGs in an Android app:

- [Convert the SVGs to Android VectorDrawables](#convert-svgs-to-android-vectordrawables) when you have a fixed set of icons.
- [Render the SVG path data at runtime](#render-svg-path-data-at-runtime) when your icon set is dynamic or comes from a server.

Both examples use the `pencil` icon from the `lucide-static` package.

## Getting the SVG files

Every icon is available as an individual SVG in the `lucide-static` package, or from the Lucide website:

```sh
pnpm add lucide-static
```

The file is at `node_modules/lucide-static/icons/pencil.svg`:

```xml
<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
  <path d="m15 5 4 4" />
</svg>
```

If you do not already have a JavaScript build step, download the SVG from the icon page on [lucide.dev](https://lucide.dev/icons/) and place it in `res/drawable` after converting it.

## Convert SVGs to Android VectorDrawables

[`VectorDrawable`](https://developer.android.com/develop/ui/views/graphics/vector-drawable-resources) is Android's native vector format. It only supports `<path>` elements, so an SVG that uses `<circle>` or `<rect>` elements needs those shapes converted to path data first. Android Studio's **[Vector Asset](https://developer.android.com/studio/write/vector-asset-studio)** importer does this conversion:

1. In Android Studio, select **File → New → Vector Asset**.
2. Choose **Local file (SVG, PSD)** and select `pencil.svg`.
3. Set the name to `ic_lucide_pencil` and the size to `24dp`.
4. Finish the import, then check the generated XML: the stroke attributes should match the SVG (`strokeWidth="2"`, round caps, round joins), and `<circle>`/`<rect>` elements should have become `<path>` elements.

The converted file looks like this, and can be copied directly into `app/src/main/res/drawable/ic_lucide_pencil.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="@android:color/transparent"
        android:strokeColor="#FF000000"
        android:strokeWidth="2"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
    <path
        android:fillColor="@android:color/transparent"
        android:strokeColor="#FF000000"
        android:strokeWidth="2"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="m15 5 4 4" />
</vector>
```

Then use it with `painterResource` and tint it with a `ColorFilter`:

```kotlin
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp

@Composable
fun EditIcon() {
    Image(
        painter = painterResource(R.drawable.ic_lucide_pencil),
        contentDescription = "Edit",
        modifier = Modifier.size(24.dp),
        colorFilter = ColorFilter.tint(MaterialTheme.colorScheme.onSurface),
    )
}
```

The `ColorFilter` replaces the stroke color, so the same drawable works in light and dark themes. If you prefer to tint the drawable itself, set `android:tint` on the `<vector>` element instead.

### Directional icons

Some icons are direction-sensitive, such as `arrow-left`, `chevron-left`, and `undo-2`. Add `android:autoMirrored="true"` to the `<vector>` element so Android mirrors the drawable in right-to-left layouts. The converted `arrow-left` drawable looks like this:

```xml
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:autoMirrored="true"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="@android:color/transparent"
        android:strokeColor="#FF000000"
        android:strokeWidth="2"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="m12 19-7-7 7-7" />
    <path
        android:fillColor="@android:color/transparent"
        android:strokeColor="#FF000000"
        android:strokeWidth="2"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="M19 12H5" />
</vector>
```

Icons that represent a physical object (a person, a camera, a phone) should not be mirrored.

## Render SVG path data at runtime

If you keep the SVG path data as strings, you can parse it with Compose's `PathParser` and draw it on a `Canvas`. This avoids generating one drawable per icon and lets you tint and size icons with regular Compose state:

```kotlin
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

private val pencilPaths = listOf(
    "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
    "m15 5 4 4",
)

@Composable
fun LucideIcon(
    paths: List<String>,
    description: String,
    tint: Color,
    modifier: Modifier = Modifier,
    size: Dp = 24.dp,
) {
    val parsed = remember(paths) {
        paths.map { PathParser().parsePathString(it).toPath() }
    }

    Canvas(
        modifier = modifier
            .size(size)
            .semantics { contentDescription = description },
    ) {
        val unit = this.size.width / 24f
        scale(unit, unit, pivot = Offset.Zero) {
            parsed.forEach { path ->
                drawPath(
                    path = path,
                    color = tint,
                    style = Stroke(width = 2f, cap = StrokeCap.Round, join = StrokeJoin.Round),
                )
            }
        }
    }
}
```

Use it with the path data from an icon:

```kotlin
import androidx.compose.material3.MaterialTheme

LucideIcon(
    paths = pencilPaths,
    description = "Edit",
    tint = MaterialTheme.colorScheme.onSurface,
)
```

The drawable and the runtime renderer both draw on a 24-unit grid, so `unit = size / 24` keeps the stroke width, caps, and joins identical to the SVG at any icon size.

### Caveats

- This snippet handles `<path>` elements. Icons that contain `<circle>`, `<rect>`, or `<line>` elements (for example `image`, `mic`, `square`, and `badge-info`) need those shapes converted to path data first, or drawn separately with `drawCircle` and `drawRoundRect`.
- Some icons mix stroked paths with filled shapes (for example `key-round` and `palette` contain `fill="currentColor"` circles). Draw the filled primitives with a `Fill` style and the stroked paths with a `Stroke` style.
- Keep the stroke width in the 24-unit grid. Do not scale it with the screen density; the `scale` block already scales it with the icon size.

## License and attribution

Lucide is released under the ISC License. Some icons are derived from [Feather](https://github.com/feathericons/feather) and are licensed under the MIT License; both notices are included in the [`LICENSE`](https://github.com/lucide-icons/lucide/blob/main/LICENSE) file.

When you redistribute the SVGs or the generated VectorDrawables inside your app, keep the copyright and license notice with the assets (for example, in your app's third-party licenses screen). The ISC License requires the copyright notice and permission notice to appear in all copies, and the MIT License requires the same for the Feather-derived icons.

Lucide's brand logos are not covered by the icon license; see the [brand logos statement](https://github.com/lucide-icons/lucide/blob/main/BRAND_LOGOS_STATEMENT.md) before using a brand logo.
