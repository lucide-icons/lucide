import fs from 'fs/promises';
import path from 'path';
import { readMetadata } from './readMetadata.ts';
import { resolveMetadataExtends } from './resolveMetadataExtends.ts';
import { readGroups } from './readGroups.ts';
import { type IconMetadata } from '../../build-icons/types.ts';

export interface ReadAllMetadataOptions {
  /** Extendable icons left out of the result, e.g. `icons/` when reading `lab/`. */
  baseDirectory?: string;
}

/** Reads a directory's metadata files without resolving markers. */
export const readRawMetadata = async (directory: string): Promise<Record<string, IconMetadata>> => {
  const directoryContent = await fs.readdir(directory);

  const metaDataPromises = directoryContent
    .filter((file) => path.extname(file) === '.json')
    .map(async (file) => [path.basename(file, '.json'), await readMetadata(file, directory)]);

  const metadata = await Promise.all(metaDataPromises);

  if (metadata.length === 0) {
    throw new Error(`No metadata files found in directory: ${directory}`);
  }

  return Object.fromEntries(metadata);
};

/**
 * Reads metadata from the icons/lab/categories directories
 *
 * @param {string} directory
 * @param {object} [options]
 * @returns {object} A map of icon or category metadata, typed as `T` (icon metadata by default)
 */
export const readAllMetadata = async <T = IconMetadata>(
  directory: string,
  { baseDirectory }: ReadAllMetadataOptions = {},
): Promise<Record<string, T>> => {
  const metadataMap = await readRawMetadata(directory);
  const baseMetadata = baseDirectory ? await readRawMetadata(baseDirectory) : {};

  // Resolve extends and group references
  const groups = await readGroups();

  try {
    return (await resolveMetadataExtends(metadataMap, { groups, baseMetadata })) as Record<
      string,
      T
    >;
  } catch (error) {
    throw new Error(
      `Failed to resolve metadata extends: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};
