import fs from 'fs';
import path from 'path';
import { readAllMetadata } from '@lucide/helpers';

const currentDir = process.cwd();
const ICONS_DIR = path.resolve(currentDir, '../icons');
const LAB_DIR = path.resolve(currentDir, '../lab');

const labDirectory = path.resolve(currentDir, '.vitepress/data/lab');
const location = path.resolve(currentDir, labDirectory, 'iconMetaData.ts');

if (fs.existsSync(location)) {
  fs.unlinkSync(location);
}

if (!fs.existsSync(labDirectory)) {
  fs.mkdirSync(labDirectory);
}

// Bake resolved markers into the index; lab icons may extend core icons.
const iconMetaData = await readAllMetadata(LAB_DIR, { baseDirectory: ICONS_DIR });

try {
  await fs.promises.writeFile(
    location,
    `export default ${JSON.stringify(iconMetaData, null, 2)};\n`,
    'utf-8',
  );

  console.log('Successfully write lab icon json file index');
} catch (error) {
  throw new Error(`Something went wrong generating lab icon json file index file,\n ${error}`);
}
