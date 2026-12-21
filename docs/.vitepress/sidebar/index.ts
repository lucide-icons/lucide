import { DefaultTheme, UserConfig } from 'vitepress';
import { reactSidebar } from './react.ts';
import { vueSidebar } from './vue.ts';
import { svelteSidebar } from './svelte.ts';
import { lucideSidebar } from './lucide.ts';
import { solidSidebar } from './solid.ts';
import { preactSidebar } from './preact.ts';
import { reactNativeSidebar } from './react-native.ts';
import { astroSidebar } from './astro.ts';
import { honoSidebar } from './hono.ts';
import { resourcesSidebar } from './resources.ts';
import { angularSidebar } from './angular.ts';
import { lucideStaticSidebar } from './static.ts';

type Sidebar = UserConfig<DefaultTheme.Config>['themeConfig']['sidebar'];

export const guideSidebarTop: DefaultTheme.SidebarItem[] = [
  {
    text: 'Introduction',
    items: [
      { text: 'What is Lucide?', link: '/guide/' },
      { text: 'Version 1', link: '/guide/version-1' },
      { text: 'Version 2', link: '/guide/version-2' },
      { text: 'Installation', link: '/guide/installation' },
    ],
  },
];

const sidebar: Sidebar = {
  '/guide': [{ text: '', link: '/' }],
  '/guide/lucide/': lucideSidebar,
  '/guide/react/': reactSidebar,
  '/guide/vue/': vueSidebar,
  '/guide/svelte/': svelteSidebar,
  '/guide/solid/': solidSidebar,
  '/guide/astro/': astroSidebar,
  '/guide/hono/': honoSidebar,
  '/guide/preact/': preactSidebar,
  '/guide/react-native/': reactNativeSidebar,
  '/guide/angular/': angularSidebar,
  '/guide/static/': lucideStaticSidebar,
  '/how-to': resourcesSidebar,
  '/community': resourcesSidebar,
  '/contribute': resourcesSidebar,
  '/license': resourcesSidebar,
  '/code-of-conduct': resourcesSidebar,
  '/brand-logo-statement': resourcesSidebar,
  // This should be here to keep the sidebar shown on the icons page
  icons: [{ text: '', link: '/' }],
};

export default sidebar;
