import { Hono } from 'hono';
import type { Child } from 'hono/jsx';
import { Info } from '@lucide/hono';
import IconShowcase from './IconShowcase';

const Layout = ({ title, children }: { title: string; children: Child }) => (
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>{title}</title>
    </head>
    <body>{children}</body>
  </html>
);

const app = new Hono();

app.get('/', (c) =>
  c.html(
    <Layout title="Lucide Hono Vite integration">
      <IconShowcase />
      <a href="/about">About</a>
    </Layout>,
  ),
);

app.get('/about', (c) =>
  c.html(
    <Layout title="About">
      <main aria-label="About">
        <Info data-testid="route-icon" />
      </main>
    </Layout>,
  ),
);

export default app;
