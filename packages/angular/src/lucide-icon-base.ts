import { Component, computed, ElementRef, inject, input, Signal } from '@angular/core';
import { LUCIDE_CONFIG } from './lucide-config';
import { LucideIconData, LucideIconNode, Nullable } from './types';
import defaultAttributes from './default-attributes';
import { lucideIconTemplate } from './lucide-icon-template';
import buildLucideIconNode from './utils/buildLucideIconNode';
import { hasA11yProp } from './utils/hasA11yProp';

/**
 * @internal
 */
@Component({
  selector: 'svg[lucideIcon]',
  template: lucideIconTemplate,
  host: {
    ...defaultAttributes,
    '[class]': 'computedClass()',
    '[attr.width]': 'computedWidth()',
    '[attr.height]': 'computedHeight()',
    '[attr.viewBox]': 'computedViewbox()',
    '[attr.stroke]': 'computedStroke()',
    '[attr.stroke-width]': 'computedStrokeWidth()',
    '[attr.aria-hidden]': 'computedAriaHidden()',
  },
})
export abstract class LucideIconBase {
  protected abstract readonly icon: Signal<Nullable<LucideIconData>>;
  protected readonly iconConfig = inject(LUCIDE_CONFIG);
  private readonly elementRef = inject<ElementRef<SVGElement>>(ElementRef);

  /**
   * An optional accessible label for the icon.
   * - If provided, it will add the title as an [`<svg:title>` element](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/title).
   * - If not provided, and the element has no `aria-*`, `role` or `title` attribute, the component will add an `aria-hidden="true"` attribute automatically.
   * - An explicit `aria-hidden` attribute takes precedence over this automatic behavior.
   *
   * @remarks
   * Please refer to our [Accessibility guide](https://lucide.dev/guide/advanced/accessibility) regarding this matter.
   * Adding accessible labels to icons is normally not necessary:
   * - If your icon is decorative (as most icons are) just leave it as hidden from screen readers.
   * - If your icon is interactive, it should be contained within an interactive element (e.g. button), and you should probably set your accessible label on that element.
   * - If your icon is functional (e.g. used in place of a label), feel free to use this property.
   */
  readonly title = input<Nullable<string>>();
  /**
   * Overrides automatic accessibility visibility. Null or undefined restores automatic behavior.
   */
  readonly ariaHidden = input<Nullable<boolean | string>>(undefined, { alias: 'aria-hidden' });
  /**
   * Optional CSS classes for the icon.
   */
  readonly class = input<Nullable<string>>();
  /**
   * Width and height.
   * @default 24
   */
  readonly size = input(this.iconConfig.size, {
    transform: (value: Nullable<string | number>) => value ?? this.iconConfig.size,
  });
  /**
   * Icon width.
   * @default 24
   */
  readonly width = input(null);
  /**
   * Icon height.
   * @default 24
   */
  readonly height = input(null);
  /**
   * Stroke color.
   * @default currentColor
   */
  readonly color = input(this.iconConfig.color, {
    transform: (value: Nullable<string>) => value ?? this.iconConfig.color,
  });
  /**
   * Stroke width
   * @default 2
   */
  readonly strokeWidth = input(this.iconConfig.strokeWidth, {
    transform: (value: Nullable<string | number>) => value ?? this.iconConfig.strokeWidth,
  });
  /**
   * If set to true, it adds [`vector-effect="non-scaling-stroke"`](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/vector-effect) to child elements.
   */
  readonly nonScalingStroke = input(this.iconConfig.nonScalingStroke, {
    transform: (value: Nullable<boolean>) => value ?? this.iconConfig.nonScalingStroke,
  });
  /**
   * Replaces the `lucide` class. The `lucide-<name>` classes are kept.
   * @default lucide
   */
  readonly defaultClass = input(this.iconConfig.defaultClass, {
    transform: (value: Nullable<string>) => value ?? this.iconConfig.defaultClass,
  });

  /**
   * @internal
   */
  protected readonly computedIcon = computed(() => {
    const icon = this.icon();
    return icon
      ? buildLucideIconNode(icon, {
          width: this.width() ?? this.size(),
          height: this.height() ?? this.size(),
          color: this.color(),
          strokeWidth: this.strokeWidth(),
          nonScalingStroke: this.nonScalingStroke(),
          className: this.class() ?? undefined,
          defaultClass: this.defaultClass(),
        })
      : null;
  });

  /**
   * @internal
   */
  protected readonly computedAttributes = computed<LucideIconNode[1] | undefined>(
    () => this.computedIcon()?.[1],
  );

  /**
   * @internal
   */
  protected readonly computedIconNode = computed(() => this.computedIcon()?.[2] ?? []);

  /**
   * @internal
   */
  protected readonly computedWidth = computed(
    () => this.computedAttributes()?.['width'] ?? this.iconConfig.size,
  );

  /**
   * @internal
   */
  protected readonly computedHeight = computed(
    () => this.computedAttributes()?.['height'] ?? this.iconConfig.size,
  );

  /**
   * @internal
   */
  protected readonly computedStroke = computed(
    () => this.computedAttributes()?.['stroke'] ?? this.iconConfig.color,
  );

  /**
   * @internal
   */
  protected readonly computedStrokeWidth = computed(
    () => this.computedAttributes()?.['stroke-width'] ?? this.iconConfig.strokeWidth,
  );

  /**
   * @internal
   */
  protected computedAriaHidden(): boolean | string {
    return this.ariaHidden() ?? (this.title() == null && !this.hasA11yAttribute());
  }

  /**
   * Whether the host element has an `aria-*`, `role` or `title` attribute.
   * Read from the DOM on every host binding check, since attributes set by the parent are not signals.
   * `aria-hidden` is skipped because this component sets it itself.
   *
   * @internal
   */
  private hasA11yAttribute(): boolean {
    const names = this.elementRef.nativeElement
      .getAttributeNames()
      .filter((name) => name !== 'aria-hidden');
    return hasA11yProp(Object.fromEntries(names.map((name) => [name, true])));
  }

  /**
   * @internal
   */
  protected readonly computedViewbox = computed(
    () => this.computedAttributes()?.['viewBox'] ?? '0 0 24 24',
  );

  /**
   * @internal
   */
  protected readonly computedClass = computed(
    () => this.computedAttributes()?.['class'] ?? this.defaultClass(),
  );
}
