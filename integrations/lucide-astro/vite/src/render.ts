import { renderToString } from '@astrojs/runtime';
import Page from './Page.astro';

export const renderPage = (variant: 'home' | 'about' = 'home') =>
  renderToString(Page, {
    props: { variant },
    partial: true,
  });
