import type { queries, BoundFunctions } from '@testing-library/dom';
import type { AstroComponentFactory } from '@astrojs/runtime';
import type { AstroComponent } from '../../src/types';

export type RenderOptions = {
  props?: Record<string, unknown>;
  slots?: Record<string, string>;
};

export type Renderable = AstroComponentFactory | AstroComponent;

export type RenderFn = (
  component: Renderable,
  options?: RenderOptions,
) => Promise<
  {
    container: HTMLElement;
    html: string;
  } & BoundFunctions<typeof queries>
>;
