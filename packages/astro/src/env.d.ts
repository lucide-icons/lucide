declare module '*.astro' {
  import type { AstroComponentFactory } from '@astrojs/runtime/types';
  const Component: AstroComponentFactory;
  export default Component;
}
