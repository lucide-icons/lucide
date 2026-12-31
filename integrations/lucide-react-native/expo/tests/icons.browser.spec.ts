import { chromium, type Browser, type Page } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, test } from 'vitest';

// Opens the web build that `expo export` wrote, so this covers Metro's output for the web and
// not a second build by Vite. Vite is only the static file server here.

let server: PreviewServer;
let browser: Browser;
let page: Page;
const errors: string[] = [];

beforeAll(async () => {
  server = await preview({
    root: new URL('..', import.meta.url).pathname,
    configFile: false,
    logLevel: 'error',
    build: { outDir: 'dist' },
    preview: { port: 0 },
  });
  browser = await chromium.launch();
  page = await browser.newPage();
  // The fixture has no favicon, and the browser logs the missing file as an error.
  await page.route('**/favicon.ico', (route) => route.fulfill({ status: 204 }));
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

  await page.goto(server.resolvedUrls!.local[0]);
  await page.getByTestId('static-icon').waitFor();
});

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

const attributes = (testID: string) =>
  page
    .getByTestId(testID)
    .evaluate((element) =>
      Object.fromEntries([...element.attributes].map(({ name, value }) => [name, value])),
    );
const shapes = (testID: string) => page.getByTestId(testID).innerHTML();

test('renders the Expo web export without errors', async () => {
  expect(await page.getByTestId('static-icon').isVisible()).toBe(true);
  expect(errors).toEqual([]);
});

test('renders default, custom and provider attributes', async () => {
  expect(await attributes('static-icon')).toMatchObject({
    width: '24',
    height: '24',
    viewBox: '0 0 24 24',
    stroke: 'currentColor',
  });
  expect(await attributes('custom-icon')).toMatchObject({
    width: '48',
    height: '48',
    stroke: 'red',
    'stroke-width': '2',
  });
  expect(await attributes('provider-icon')).toMatchObject({
    width: '32',
    stroke: 'purple',
    'stroke-width': '3',
  });
  expect(await attributes('labelled-icon')).toMatchObject({ 'aria-label': 'Labelled circle' });
});

test('renders aliases, subpath imports and custom icon nodes', async () => {
  expect(await shapes('alias-icon')).toBe(await shapes('canonical-icon'));
  expect(await shapes('subpath-icon')).toBe(await shapes('static-icon'));
  expect(await shapes('alias-subpath-icon')).toContain('<path');
  expect(await shapes('icon-node-icon')).toContain('d="M4 12h16"');
});
