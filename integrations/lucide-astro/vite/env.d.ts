declare module '*.astro' {
  import type { AstroComponentFactory } from '@astrojs/runtime';

  const Component: AstroComponentFactory;
  export default Component;
}
