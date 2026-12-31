import { describe, it, expect, vi } from 'vitest';
import { createIcons, icons } from '../src/lucide';
import { getOriginalSvg } from './helpers';

describe('createIcons', () => {
  it('should read elements from DOM and replace it with icons', () => {
    document.body.innerHTML = `<i data-lucide="volume-2"></i>`;

    createIcons({ icons });

    const svg = getOriginalSvg('volume-2');

    expect(document.body.innerHTML).toBe(svg);
    expect(document.body.innerHTML).toMatchSnapshot();
  });

  it('should customize the name attribute', () => {
    document.body.innerHTML = `<i data-custom-name="volume-2"></i>`;

    createIcons({
      icons,
      nameAttr: 'data-custom-name',
    });

    const hasSvg = !!document.querySelector('svg');

    expect(hasSvg).toBeTruthy();
  });

  it('should only execute given provided context', () => {
    document.body.innerHTML = `<div id="context"><i data-lucide="volume-2"></i></div><i data-lucide="funnel"></i>`;

    const context = document.querySelector('#context')!;
    createIcons({
      icons,
      root: context,
    });

    const hasSvg = !!document.querySelector('svg.lucide-volume-2');
    const hasUnreplaced = !!document.querySelector('i[data-lucide="funnel"]');

    expect(hasSvg).toBeTruthy();
    expect(hasUnreplaced).toBeTruthy();
  });

  it('should add custom attributes', () => {
    document.body.innerHTML = `<i data-lucide="volume-2" class="lucide"></i>`;

    const attrs = {
      class: 'lucide lucide-volume-2 icon custom-class',
      fill: 'black',
    };

    createIcons({ icons, attrs });

    const element = document.querySelector('svg') as SVGSVGElement;

    expect(document.body.innerHTML).toMatchSnapshot();

    for (const [name, value] of Object.entries(attrs)) {
      expect(element).toHaveAttribute(name, value);
    }
  });

  it('should inherit elements attributes', () => {
    document.body.innerHTML = `<i data-lucide="sun" data-theme-switcher="light"></i>`;

    const attrs = {
      'data-theme-switcher': 'light',
      'aria-hidden': 'true',
    };

    createIcons({ icons });

    const element = document.querySelector('svg') as SVGSVGElement;

    for (const [name, value] of Object.entries(attrs)) {
      expect(element).toHaveAttribute(name, value);
    }
  });

  it('should read elements from DOM and replace icon with alias name', () => {
    document.body.innerHTML = `<i data-lucide="grid"></i>`;

    createIcons({ icons });

    const svg = getOriginalSvg('grid-3x3', 'grid');

    expect(document.body.innerHTML).toBe(svg);
    expect(document.body.innerHTML).toMatchSnapshot();
  });

  it('should add aria-hidden attribute when no a11y props are present', () => {
    document.body.innerHTML = `<i data-lucide="volume-2" class="lucide"></i>`;

    createIcons({ icons });

    const element = document.querySelector('svg') as SVGSVGElement;

    expect(element).toHaveAttribute('aria-hidden', 'true');
  });

  it('should not add aria-hidden attribute when a11y props are present', () => {
    document.body.innerHTML = `<i data-lucide="volume-2" class="lucide" aria-label="Volume"></i>`;

    createIcons({ icons });

    const element = document.querySelector('svg') as SVGSVGElement;

    expect(element).not.toHaveAttribute('aria-hidden');
    expect(element).toHaveAttribute('aria-label', 'Volume');
  });

  it('should not add aria-hidden when an aria-label is passed through attrs', () => {
    document.body.innerHTML = `<i data-lucide="volume-2"></i>`;

    createIcons({ icons, attrs: { 'aria-label': 'Volume' } });

    const element = document.querySelector('svg');

    expect(element).not.toHaveAttribute('aria-hidden');
    expect(element).toHaveAttribute('aria-label', 'Volume');
  });

  it('should not add aria-hidden attribute when a title attribute is present', () => {
    document.body.innerHTML = `<i data-lucide="volume-2" class="lucide" title="Volume"></i>`;

    createIcons({ icons });

    const element = document.querySelector('svg') as SVGSVGElement;

    expect(element).not.toHaveAttribute('aria-hidden');
    expect(element).toHaveAttribute('title', 'Volume');
  });

  it('should not add aria-hidden attribute when a role attribute is present', () => {
    document.body.innerHTML = `<i data-lucide="volume-2" class="lucide" role="img"></i>`;

    createIcons({ icons });

    const element = document.querySelector('svg') as SVGSVGElement;

    expect(element).not.toHaveAttribute('aria-hidden');
    expect(element).toHaveAttribute('role', 'img');
  });

  it('should never override aria-hidden attribute', () => {
    document.body.innerHTML = `<i data-lucide="volume-2" class="lucide" aria-hidden="false"></i>`;

    createIcons({ icons });

    const element = document.querySelector('svg') as SVGSVGElement;

    expect(element).toHaveAttribute('aria-hidden', 'false');
  });

  it('should not replace icons inside template elements by default', () => {
    document.body.innerHTML = `<template><i data-lucide="house"></i></template>`;

    createIcons({ icons });
    const hasIcon = !!document.querySelector('template')?.content.querySelector('svg');
    expect(hasIcon).toBeFalsy();
  });

  it('should replace icons inside template elements when replaceInsideTemplates is true', () => {
    document.body.innerHTML = `<template><i data-lucide="house"></i></template>`;

    createIcons({ icons, inTemplates: true });
    const hasIcon = !!document.querySelector('template')?.content.querySelector('svg');
    expect(hasIcon).toBeTruthy();
  });

  it('should throw an error when icons object is empty', () => {
    expect(() => createIcons({ icons: {} })).toThrowError(/Please provide an icons object/);
  });

  it('should replace icons within a DocumentFragment root', () => {
    const fragment = document.createDocumentFragment();
    const iconEl = document.createElement('i');
    iconEl.setAttribute('data-lucide', 'volume-2');
    fragment.appendChild(iconEl);

    createIcons({ icons, root: fragment });

    const hasSvg = !!fragment.querySelector('svg.lucide-volume-2');
    expect(hasSvg).toBeTruthy();
  });

  it('should replace the lucide class with defaultClass', () => {
    document.body.innerHTML = `<i data-lucide="volume-2" class="own"></i>`;

    createIcons({ icons, defaultClass: 'icon' });

    expect(document.querySelector('svg')).toHaveAttribute('class', 'icon lucide-volume-2 own');

    // The new `<svg>` keeps `data-lucide`, so a later call replaces it again.
    createIcons({ icons, defaultClass: 'icon' });

    expect([...document.querySelector('svg')!.classList].sort()).toEqual([
      'icon',
      'lucide-volume-2',
      'own',
    ]);
  });

  it('should leave out the lucide class when defaultClass is empty', () => {
    document.body.innerHTML = `<i data-lucide="volume-2"></i>`;

    createIcons({ icons, defaultClass: '' });

    expect(document.querySelector('svg')).toHaveAttribute('class', 'lucide-volume-2');
  });

  it('should apply defaultClass inside templates and to the deprecated icon-name attribute', () => {
    document.body.innerHTML = `<template><i data-lucide="house"></i></template><i icon-name="sun"></i>`;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    createIcons({ icons, inTemplates: true, defaultClass: 'icon' });

    const template = document.querySelector('template')!;

    expect(template.content.querySelector('svg')?.getAttribute('class')).toBe('icon lucide-house');
    expect(document.querySelector('svg')).toHaveAttribute('class', 'icon lucide-sun');

    warn.mockRestore();
  });
});
