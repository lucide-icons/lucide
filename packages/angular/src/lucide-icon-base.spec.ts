import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inputBinding,
  signal,
  ViewEncapsulation,
  WritableSignal,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { provideLucideConfig } from './lucide-config';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { lucideIconTemplate } from './lucide-icon-template';
import { LucideIconBase } from './lucide-icon-base';
import { LucideIconData } from './types';

@Component({
  selector: 'svg[lucideCircleCheck], svg[lucideCheckCircle2]',
  template: lucideIconTemplate,
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LucideCircleCheck extends LucideIconBase {
  static readonly icon: LucideIconData = {
    name: 'circle-check',
    size: 24,
    node: [
      ['circle', { cx: '12', cy: '12', r: '10' }],
      ['path', { d: 'm9 12 2 2 4-4' }],
    ],
    aliases: ['check-circle-2'],
  };
  protected override readonly icon = signal(LucideCircleCheck.icon);
}

@Component({
  template: `<svg lucideCircleCheck class="custom-icon"></svg>`,
  imports: [LucideCircleCheck],
})
class ClassHostComponent {}

@Component({
  template: `<svg
    lucideCircleCheck
    class="custom-icon"
    [size]="size()"
    [class.rotate-180]="open()"
    [ngClass]="{ active: open() }"
  ></svg>`,
  imports: [LucideCircleCheck, NgClass],
})
class BoundClassHostComponent {
  readonly open = signal(true);
  readonly size = signal(24);
}

@Component({
  template: `<svg lucideCircleCheck aria-label="Done"></svg>`,
  imports: [LucideCircleCheck],
})
class AriaLabelHostComponent {}

@Component({
  template: `<svg lucideCircleCheck role="img" aria-labelledby="done-title"></svg>`,
  imports: [LucideCircleCheck],
})
class RoleHostComponent {}

@Component({
  template: `<svg lucideCircleCheck [attr.aria-label]="label()"></svg>`,
  imports: [LucideCircleCheck],
})
class BoundAriaLabelHostComponent {
  readonly label = signal<string | null>(null);
}

@Component({
  template: `<svg lucideCircleCheck [attr.aria-description]="description"></svg>`,
  imports: [LucideCircleCheck],
})
class BoundPlainAriaDescriptionHostComponent {
  description: string | null = null;
}

@Component({
  template: `<svg lucideCircleCheck aria-hidden="true" aria-label="Done" [title]="title()"></svg>`,
  imports: [LucideCircleCheck],
})
class ExplicitlyHiddenHostComponent {
  readonly title = signal<string | null>(null);
}

@Component({
  template: `<svg lucideCircleCheck aria-hidden="false"></svg>`,
  imports: [LucideCircleCheck],
})
class ExplicitlyExposedHostComponent {}

@Component({
  template: `<svg lucideCircleCheck [aria-hidden]="hidden()" [attr.aria-label]="label()"></svg>`,
  imports: [LucideCircleCheck],
})
class BoundAriaHiddenHostComponent {
  readonly hidden = signal<boolean | string | null | undefined>(null);
  readonly label = signal<string | null>('Done');
}

describe('LucideIconBase', () => {
  let component: LucideCircleCheck;
  let fixture: ComponentFixture<LucideCircleCheck>;
  let title: WritableSignal<string | undefined>;
  let color: WritableSignal<string | undefined>;
  let size: WritableSignal<string | number | undefined>;
  let strokeWidth: WritableSignal<string | number | undefined>;
  let nonScalingStroke: WritableSignal<boolean | undefined>;
  const getSvgAttribute = (attr: string) => fixture.nativeElement.getAttribute(attr);
  const expectSvgClasses = (classes: string[], svg: SVGElement = fixture.nativeElement) => {
    for (const cssClass of classes) {
      expect(svg.classList.contains(cssClass)).toBe(true);
    }
  };
  const getRenderedChildren = () => Array.from(fixture.nativeElement.children) as Element[];
  function createComponent() {
    return TestBed.createComponent(LucideCircleCheck, {
      inferTagName: true,
      bindings: [
        inputBinding('title', title),
        inputBinding('color', color),
        inputBinding('size', size),
        inputBinding('strokeWidth', strokeWidth),
        inputBinding('nonScalingStroke', nonScalingStroke),
      ],
    });
  }
  beforeEach(async () => {
    title = signal(undefined);
    color = signal(undefined);
    size = signal(undefined);
    strokeWidth = signal(undefined);
    nonScalingStroke = signal(undefined);
    fixture = createComponent();
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should render children', () => {
    fixture.detectChanges();
    const children = getRenderedChildren();
    expect(children.map((child) => child.tagName.toLowerCase())).toEqual(['circle', 'path']);
    expect(children[0].outerHTML).toBe('<circle cx="12" cy="12" r="10"></circle>');
    expect(children[1].outerHTML).toBe('<path d="m9 12 2 2 4-4"></path>');
  });

  describe('class', () => {
    it('should add all classes', () => {
      fixture.detectChanges();
      expectSvgClasses(['lucide', 'lucide-circle-check', 'lucide-check-circle-2']);
    });
    it('should preserve user classes', () => {
      const hostFixture = TestBed.createComponent(ClassHostComponent);
      hostFixture.detectChanges();
      const svg = hostFixture.nativeElement.querySelector('svg');
      expectSvgClasses(
        ['custom-icon', 'lucide', 'lucide-circle-check', 'lucide-check-circle-2'],
        svg,
      );
    });
    it('should preserve classes from class bindings', async () => {
      const hostFixture = TestBed.createComponent(BoundClassHostComponent);
      const { open, size } = hostFixture.componentInstance;
      const svg = hostFixture.nativeElement.querySelector('svg');
      const iconClasses = ['custom-icon', 'lucide', 'lucide-circle-check'];
      hostFixture.detectChanges();
      expectSvgClasses([...iconClasses, 'rotate-180', 'active'], svg);

      size.set(32);
      await hostFixture.whenStable();
      expect(svg.getAttribute('width')).toBe('32');
      expectSvgClasses([...iconClasses, 'rotate-180', 'active'], svg);

      open.set(false);
      await hostFixture.whenStable();
      expectSvgClasses(iconClasses, svg);
      expect(svg.classList.contains('rotate-180')).toBe(false);
      expect(svg.classList.contains('active')).toBe(false);
    });
    it('should replace the lucide class with defaultClass', () => {
      const defaultClass = signal<string | null>('icon');
      const iconFixture = TestBed.createComponent(LucideCircleCheck, {
        inferTagName: true,
        bindings: [inputBinding('defaultClass', defaultClass)],
      });
      const getClasses = () => [...iconFixture.nativeElement.classList].sort();
      const iconClasses = ['lucide-check-circle-2', 'lucide-circle-check'];

      iconFixture.detectChanges();
      expect(getClasses()).toEqual(['icon', ...iconClasses]);

      defaultClass.set('');
      iconFixture.detectChanges();
      expect(getClasses()).toEqual(iconClasses);

      defaultClass.set(null);
      iconFixture.detectChanges();
      expect(getClasses()).toEqual(['lucide', ...iconClasses]);
    });
    it('should use defaultClass from the config', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideLucideConfig({ defaultClass: 'global-icon' })],
      });
      const hostFixture = TestBed.createComponent(ClassHostComponent);
      hostFixture.detectChanges();
      const svg = hostFixture.nativeElement.querySelector('svg');
      expectSvgClasses(['global-icon', 'custom-icon', 'lucide-circle-check'], svg);
      expect(svg.classList.contains('lucide')).toBe(false);
    });
  });

  describe('color', () => {
    it('should default to currentColor', () => {
      fixture.detectChanges();
      expect(getSvgAttribute('stroke')).toBe('currentColor');
    });
    it('should set color', () => {
      color.set('red');
      fixture.detectChanges();
      expect(getSvgAttribute('stroke')).toBe('red');
    });
  });

  describe('size', () => {
    it('should default to 24', () => {
      fixture.detectChanges();
      expect(getSvgAttribute('width')).toBe('24');
      expect(getSvgAttribute('height')).toBe('24');
    });
    it('should set size', () => {
      size.set(12);
      fixture.detectChanges();
      expect(getSvgAttribute('width')).toBe('12');
      expect(getSvgAttribute('height')).toBe('12');
    });
    it('should allow string size', () => {
      size.set('18');
      fixture.detectChanges();
      expect(getSvgAttribute('width')).toBe('18');
      expect(getSvgAttribute('height')).toBe('18');
    });
    it('should set viewBox', () => {
      size.set('18');
      fixture.detectChanges();
      expect(getSvgAttribute('viewBox')).toBe('0 0 24 24');
    });
  });

  describe('strokeWidth', () => {
    it('should default to 2', () => {
      fixture.detectChanges();
      expect(getSvgAttribute('stroke-width')).toBe('2');
    });
    it('should set stroke width', () => {
      strokeWidth.set(1.41);
      fixture.detectChanges();
      expect(getSvgAttribute('stroke-width')).toBe('1.41');
    });
    it('should allow string stroke width', () => {
      strokeWidth.set('0.125rem');
      fixture.detectChanges();
      expect(getSvgAttribute('stroke-width')).toBe('0.125rem');
    });
  });

  describe('nonScalingStroke', () => {
    it('should not adjust stroke width', () => {
      strokeWidth.set(2);
      size.set(12);
      nonScalingStroke.set(false);
      fixture.detectChanges();
      expect(getSvgAttribute('stroke-width')).toBe('2');
    });
    it('should not set vector-effect on children', () => {
      nonScalingStroke.set(false);
      fixture.detectChanges();
      for (const child of getRenderedChildren()) {
        expect(child.getAttribute('vector-effect')).toBeNull();
      }
    });
    it('should set vector-effect on children', () => {
      nonScalingStroke.set(true);
      fixture.detectChanges();
      for (const child of getRenderedChildren()) {
        expect(child.getAttribute('vector-effect')).toBe('non-scaling-stroke');
      }
    });
  });

  describe('title', () => {
    it('should set title if provided', () => {
      title.set('Foobar');
      fixture.detectChanges();
      const titleEl = fixture.debugElement.query(By.css('title')).nativeElement;
      expect(titleEl).toBeDefined();
      expect(titleEl.textContent).toBe('Foobar');
    });
    it('should not set aria-hidden when title is set', () => {
      title.set('Foobar');
      fixture.detectChanges();
      expect(getSvgAttribute('aria-hidden')).toBe('false');
    });
    it('should set aria-hidden if no title is provided', () => {
      title.set(undefined);
      fixture.detectChanges();
      expect(getSvgAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('accessibility attributes', () => {
    const renderSvg = <T>(host: new () => T) => {
      const hostFixture = TestBed.createComponent(host);
      hostFixture.detectChanges();
      return { hostFixture, svg: hostFixture.nativeElement.querySelector('svg') as SVGElement };
    };
    it('should not set aria-hidden when an aria attribute is present', () => {
      const { svg } = renderSvg(AriaLabelHostComponent);
      expect(svg.getAttribute('aria-label')).toBe('Done');
      expect(svg.getAttribute('aria-hidden')).toBe('false');
    });
    it('should not set aria-hidden when a role attribute is present', () => {
      const { svg } = renderSvg(RoleHostComponent);
      expect(svg.getAttribute('aria-hidden')).toBe('false');
    });
    it('should preserve explicit aria-hidden even when an accessible label or title is present', async () => {
      const { hostFixture, svg } = renderSvg(ExplicitlyHiddenHostComponent);
      expect(svg.getAttribute('aria-label')).toBe('Done');
      expect(svg.getAttribute('aria-hidden')).toBe('true');

      hostFixture.componentInstance.title.set('Done');
      await hostFixture.whenStable();
      expect(svg.getAttribute('aria-hidden')).toBe('true');

      hostFixture.componentInstance.title.set(null);
      await hostFixture.whenStable();
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    });
    it('should preserve explicit aria-hidden="false" without an accessible label', () => {
      const { svg } = renderSvg(ExplicitlyExposedHostComponent);
      expect(svg.getAttribute('aria-hidden')).toBe('false');
    });
    it('should follow an aria-hidden input binding and restore automatic behavior when unset', async () => {
      const { hostFixture, svg } = renderSvg(BoundAriaHiddenHostComponent);
      expect(svg.getAttribute('aria-hidden')).toBe('false');

      for (const hidden of [true, false, 'true', 'false', undefined, null]) {
        hostFixture.componentInstance.hidden.set(hidden);
        await hostFixture.whenStable();
        expect(svg.getAttribute('aria-hidden')).toBe(String(hidden ?? false));
      }

      hostFixture.componentInstance.label.set(null);
      await hostFixture.whenStable();
      expect(svg.getAttribute('aria-hidden')).toBe('true');

      hostFixture.componentInstance.hidden.set(false);
      await hostFixture.whenStable();
      expect(svg.getAttribute('aria-hidden')).toBe('false');
    });
    it('should follow a bound aria attribute', async () => {
      const { hostFixture, svg } = renderSvg(BoundAriaLabelHostComponent);
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      hostFixture.componentInstance.label.set('Done');
      await hostFixture.whenStable();
      expect(svg.getAttribute('aria-hidden')).toBe('false');
      hostFixture.componentInstance.label.set(null);
      await hostFixture.whenStable();
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    });
    it('should follow a non-signal aria binding when the host is marked for check', async () => {
      const { hostFixture, svg } = renderSvg(BoundPlainAriaDescriptionHostComponent);
      const changeDetectorRef = hostFixture.debugElement.injector.get(ChangeDetectorRef);
      expect(svg.getAttribute('aria-hidden')).toBe('true');

      hostFixture.componentInstance.description = 'Done';
      changeDetectorRef.markForCheck();
      await hostFixture.whenStable();
      expect(svg.getAttribute('aria-description')).toBe('Done');
      expect(svg.getAttribute('aria-hidden')).toBe('false');

      hostFixture.componentInstance.description = null;
      changeDetectorRef.markForCheck();
      await hostFixture.whenStable();
      expect(svg.getAttribute('aria-description')).toBeNull();
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('LUCIDE_CONFIG', () => {
    beforeEach(async () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideLucideConfig({
            color: 'red',
            strokeWidth: 1,
            size: 12,
            nonScalingStroke: true,
          }),
        ],
      });
      await TestBed.compileComponents();
      fixture = createComponent();
      component = fixture.componentInstance;
    });
    describe('color', () => {
      it('should use color from config', () => {
        fixture.detectChanges();
        expect(getSvgAttribute('stroke')).toBe('red');
      });
      it('should use override color from config', () => {
        color.set('pink');
        fixture.detectChanges();
        expect(getSvgAttribute('stroke')).toBe('pink');
      });
    });
    describe('strokeWidth', () => {
      it('should use stroke width from config', () => {
        fixture.detectChanges();
        expect(getSvgAttribute('stroke-width')).toBe('1');
      });
      it('should use override stroke width from config', () => {
        strokeWidth.set(3);
        fixture.detectChanges();
        expect(getSvgAttribute('stroke-width')).toBe('3');
      });
    });
    describe('size', () => {
      it('should use size from config', () => {
        fixture.detectChanges();
        expect(getSvgAttribute('width')).toBe('12');
        expect(getSvgAttribute('height')).toBe('12');
      });
      it('should use override size from config', () => {
        size.set('48');
        fixture.detectChanges();
        expect(getSvgAttribute('width')).toBe('48');
        expect(getSvgAttribute('height')).toBe('48');
      });
    });
    describe('nonScalingStroke', () => {
      it('should use nonScalingStroke from config', () => {
        for (const child of fixture.nativeElement.children) {
          expect(child.getAttribute('vector-effect')).toBe('non-scaling-stroke');
        }
      });
      it('should override nonScalingStroke', () => {
        nonScalingStroke.set(false);
        for (const child of fixture.nativeElement.children) {
          expect(child.getAttribute('vector-effect')).toBeNull();
        }
      });
    });
  });
});
