import { ApplicationRef, Component, destroyPlatform, Provider, Type } from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { LucideDynamicIcon } from './lucide-dynamic-icon';
import { provideLucideIcons } from './lucide-icons';
import { LucideBadgeExclamationPoint } from './icons/badge-exclamation-point';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'lucide-static-hydration-root',
  template: `<svg lucideBadgeExclamationPoint [nonScalingStroke]="true"></svg>`,
  imports: [LucideBadgeExclamationPoint],
})
class StaticHydrationRootComponent {}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'lucide-dynamic-hydration-root',
  template: `<svg [lucideIcon]="'badge-exclamation-point'"></svg>`,
  imports: [LucideDynamicIcon],
})
class DynamicHydrationRootComponent {}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'lucide-projected-hydration-root',
  template: `<svg lucideBadgeExclamationPoint title="Warning">
    @if (true) {
      <svg:circle r="1" />
    }
  </svg>`,
  imports: [LucideBadgeExclamationPoint],
})
class ProjectedHydrationRootComponent {}

describe('Lucide hydration', () => {
  let appRef: ApplicationRef | undefined;
  let warnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warnSpy = vi.spyOn(console, 'warn');
  });

  afterEach(() => {
    warnSpy.mockRestore();
    appRef?.destroy();
    appRef = undefined;
    document.body.innerHTML = '';
    delete (globalThis as { ngServerMode?: boolean }).ngServerMode;
    destroyPlatform();
  });

  async function renderAndHydrate(
    rootComponent: Type<unknown>,
    selector: string,
    providers: Provider[] = [],
  ) {
    delete (globalThis as { ngServerMode?: boolean }).ngServerMode;
    const appConfig = {
      providers: [provideClientHydration(), ...providers],
    };
    const serverAppConfig = {
      providers: [provideServerRendering(), provideClientHydration(), ...providers],
    };
    const html = await renderApplication(
      (context) => bootstrapApplication(rootComponent, serverAppConfig, context),
      {
        document: `<!doctype html><html><head></head><body><${selector}></${selector}></body></html>`,
        url: 'http://localhost/',
        allowedHosts: ['localhost'],
      },
    );
    (globalThis as { ngServerMode?: boolean }).ngServerMode = false;
    const serverDocument = new DOMParser().parseFromString(html, 'text/html');
    expectBadgeExclamationPointShapeNodes(serverDocument.querySelector('svg') as SVGSVGElement);
    document.head.innerHTML = serverDocument.head.innerHTML;
    document.body.innerHTML = serverDocument.body.innerHTML;

    appRef = await bootstrapApplication(rootComponent, appConfig);
    await appRef.whenStable();

    const hasMissingHydrationWarning = warnSpy.mock.calls.some((call: unknown[]) =>
      String(call[0]).includes('NG0505'),
    );
    expect(hasMissingHydrationWarning).toBe(false);

    return document.querySelector('svg') as SVGSVGElement;
  }

  function expectBadgeExclamationPointShapeNodes(svg: SVGSVGElement) {
    expect(Array.from(svg.children).map((child) => child.tagName.toLowerCase())).toEqual([
      'path',
      'line',
      'line',
    ]);
  }

  it('should hydrate static icon children without duplicating SSR nodes', async () => {
    const svg = await renderAndHydrate(
      StaticHydrationRootComponent,
      'lucide-static-hydration-root',
    );

    expectBadgeExclamationPointShapeNodes(svg);
    expect(svg.querySelector('[data-lucide-shape]')).toBeNull();
    for (const child of Array.from(svg.children)) {
      expect(child.getAttribute('vector-effect')).toBe('non-scaling-stroke');
    }
  });

  it('should hydrate dynamic icon children without duplicating SSR nodes', async () => {
    const svg = await renderAndHydrate(
      DynamicHydrationRootComponent,
      'lucide-dynamic-hydration-root',
      [provideLucideIcons(LucideBadgeExclamationPoint)],
    );

    expectBadgeExclamationPointShapeNodes(svg);
  });

  it('should keep the title first and the projected content last', async () => {
    const errorSpy = vi.spyOn(console, 'error');
    delete (globalThis as { ngServerMode?: boolean }).ngServerMode;
    const providers = [provideClientHydration()];
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          ProjectedHydrationRootComponent,
          { providers: [provideServerRendering(), ...providers] },
          context,
        ),
      {
        document:
          '<body><lucide-projected-hydration-root></lucide-projected-hydration-root></body>',
        url: 'http://localhost/',
        allowedHosts: ['localhost'],
      },
    );
    (globalThis as { ngServerMode?: boolean }).ngServerMode = false;
    const tags = (root: ParentNode) =>
      Array.from(root.querySelector('svg')!.children, (child) => child.localName);
    const expected = ['title', 'path', 'line', 'line', 'circle'];
    const serverDocument = new DOMParser().parseFromString(html, 'text/html');
    expect(tags(serverDocument)).toEqual(expected);
    document.head.innerHTML = serverDocument.head.innerHTML;
    document.body.innerHTML = serverDocument.body.innerHTML;

    appRef = await bootstrapApplication(ProjectedHydrationRootComponent, { providers });
    await appRef.whenStable();

    expect(tags(document)).toEqual(expected);
    expect(errorSpy.mock.calls).toEqual([]);
    errorSpy.mockRestore();
  });
});
