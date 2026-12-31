import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Resolution only: React Native ships untranspiled source, so plain Node can't load the package.

const require = createRequire(import.meta.url);

const specifiers = {
  'lucide-react-native': 'lucide-react-native',
  'lucide-react-native/icons': 'icons/index',
  'lucide-react-native/icons/camera': 'icons/camera',
  // An alias of `trash`, see #5043.
  'lucide-react-native/icons/trash-2': 'icons/trash-2',
};

const inDist = (file: string) => {
  assert.ok(existsSync(file), `${file} does not exist`);
  return file.replaceAll('\\', '/').replace(/^.*\/lucide-react-native\/dist\//, '');
};

for (const [specifier, module] of Object.entries(specifiers)) {
  test(`${specifier} resolves to an existing file for import and require`, () => {
    assert.equal(inDist(fileURLToPath(import.meta.resolve(specifier))), `esm/${module}.mjs`);
    assert.equal(inDist(require.resolve(specifier)), `cjs/${module}.js`);
  });

  test(`${specifier} resolves to the ESM build under the react-native condition`, () => {
    const url = execFileSync(
      process.execPath,
      [
        '--conditions=react-native',
        '--input-type=module',
        '--eval',
        `process.stdout.write(import.meta.resolve(${JSON.stringify(specifier)}))`,
      ],
      { cwd: import.meta.dirname, encoding: 'utf8' },
    );

    assert.equal(inDist(fileURLToPath(url)), `esm/${module}.mjs`);
  });
}
