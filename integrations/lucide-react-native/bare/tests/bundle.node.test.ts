import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

// Inspects what Metro put in the production bundles written by `pnpm build`.

const read = (file: string) =>
  readFileSync(path.join(import.meta.dirname, '../dist', file), 'utf8');

/** Metro writes an indexed source map, with the modules spread over its sections. */
interface IndexedSourceMap {
  sections: { map: { sources: string[] } }[];
}

const modulesOf = (bundle: string) => {
  const { sections } = JSON.parse(read(`${bundle}.js.map`)) as IndexedSourceMap;
  return sections.flatMap(({ map }) => map.sources.map((source) => source.replaceAll('\\', '/')));
};

const lucideModulesOf = (bundle: string) =>
  modulesOf(bundle).flatMap(
    (source) => source.match(/\/lucide-react-native\/dist\/(.+)$/)?.slice(1) ?? [],
  );

/** The directories a package was bundled from. More than one means duplicate copies. */
const copiesOf = (bundle: string, name: string) => [
  ...new Set(
    modulesOf(bundle).flatMap(
      (source) => source.match(new RegExp(`^(.*/node_modules/${name})/`))?.slice(1) ?? [],
    ),
  ),
];

for (const bundle of ['ios', 'android', 'subpaths']) {
  test(`${bundle}: bundles only the ESM build`, () => {
    const modules = lucideModulesOf(bundle);

    assert.ok(modules.includes('esm/Icon.mjs'));
    assert.deepEqual(
      modules.filter((module) => !module.startsWith('esm/')),
      [],
    );
  });

  test(`${bundle}: bundles a single copy of each peer dependency`, () => {
    for (const name of ['react', 'react-native', 'react-native-svg']) {
      assert.equal(copiesOf(bundle, name).length, 1, `${name}: ${copiesOf(bundle, name)}`);
    }
  });

  test(`${bundle}: includes the license banner once (#3744)`, () => {
    assert.equal(read(`${bundle}.js`).split('@license lucide-react-native').length - 1, 1);
  });
}

test('subpath imports only bundle the imported icons (#4442)', () => {
  const icons = lucideModulesOf('subpaths').filter((module) => module.startsWith('esm/icons/'));

  // `trash-2` is an alias module that re-exports `trash`.
  assert.deepEqual(icons.sort(), [
    'esm/icons/camera.mjs',
    'esm/icons/trash-2.mjs',
    'esm/icons/trash.mjs',
  ]);
});
