import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright';

// The browser suite renders the page as a client component. These checks run Next.js itself, so
// they cover Server Components and hydration.

const root = fileURLToPath(new URL('..', import.meta.url));
const next = createRequire(import.meta.url).resolve('next/dist/bin/next');

const serverIconIds = ['server-icon', 'server-custom-icon', 'server-shape-icon'];
const clientIconIds = ['static-icon', 'custom-icon', 'alias-icon', 'canonical-icon'];

let browser: Browser;

before(async () => {
  browser = await chromium.launch();
});

after(() => browser.close());

async function startServer(command: 'dev' | 'start') {
  const server = spawn(process.execPath, [next, command, '--port', '0'], { cwd: root });
  let output = '';

  const url = await new Promise<string>((resolve, reject) => {
    const read = (chunk: Buffer) => {
      output += chunk;
      const [localUrl] = output.match(/http:\/\/localhost:\d+/) ?? [];
      if (localUrl) resolve(localUrl);
    };

    server.stdout.on('data', read);
    server.stderr.on('data', read);
    server.on('exit', () => reject(new Error(`next ${command} stopped:\n${output}`)));
  });

  return {
    url,
    stop: async () => {
      server.kill();
      await once(server, 'exit');
    },
  };
}

/** Returns the markup of every icon on the page. */
const getIcons = (page: Page): Promise<Record<string, string>> =>
  page
    .locator('svg[data-testid]')
    .evaluateAll((icons) =>
      Object.fromEntries(icons.map((icon) => [icon.getAttribute('data-testid'), icon.outerHTML])),
    );

for (const command of ['start', 'dev'] as const) {
  test(`next ${command} renders the same configured icons on the server and in the browser`, async (t) => {
    const server = await startServer(command);
    t.after(server.stop);

    // Without JavaScript, the page keeps the markup of the server.
    const serverPage = await browser.newPage({ javaScriptEnabled: false });
    await serverPage.goto(server.url);
    const serverIcons = await getIcons(serverPage);

    const page = await browser.newPage();
    const errors: string[] = [];
    const scripts: Promise<string>[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script') scripts.push(response.text());
    });
    await page.goto(server.url);
    // It loads in an effect, so the page is hydrated once it is there.
    await page.getByTestId('dynamic-icon').waitFor();
    const { 'dynamic-icon': dynamicIcon, ...browserIcons } = await getIcons(page);

    assert.deepEqual(errors, []);
    assert.deepEqual(Object.keys(serverIcons), [...serverIconIds, ...clientIconIds]);
    assert.deepEqual(browserIcons, serverIcons);

    // `custom-icon` sets its own props. The others get the defaults from `lucide-config.ts`.
    const { 'custom-icon': customIcon, ...configuredIcons } = browserIcons;
    assert.match(customIcon, /width="48".* stroke-width="4"/);
    for (const icon of [...Object.values(configuredIcons), dynamicIcon]) {
      assert.match(icon, /width="20".* stroke-width="1.5"/);
    }
    assert.match(browserIcons['server-shape-icon'], /<circle[^>]* fill="gold"/);

    if (command === 'start') {
      const code = (await Promise.all(scripts)).join('\n');
      assert.ok(code.includes('lucide-camera'), 'The client icons are not in the scripts');
      assert.ok(!code.includes('lucide-anchor'), 'A server icon is in the scripts');
    }
  });
}
