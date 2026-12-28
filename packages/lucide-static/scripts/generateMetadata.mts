import path from 'path';
import { writeFile, getCurrentDirPath, readAllMetadata } from '@lucide/helpers';

const currentDir = getCurrentDirPath(import.meta.url);

const PACKAGE_DIR = path.resolve(currentDir, '../');
const ICONS_DIR = path.join(PACKAGE_DIR, '../../icons');
const icons = await readAllMetadata(ICONS_DIR);

const names = Object.keys(icons).sort();

for (const field of ['tags', 'categories'] as const) {
  const metadata = Object.fromEntries(names.map((name) => [name, icons[name][field]]));
  await writeFile(JSON.stringify(metadata, null, 2), `${field}.json`, PACKAGE_DIR);
}
