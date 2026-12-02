import { readAllMetadata, type ReadAllMetadataOptions } from './readAllMetadata.ts';

export type IconAliases = [iconName: string, aliases: string[]][];

export const getAllIconAliases = async (
  iconsDir: string,
  options?: ReadAllMetadataOptions,
): Promise<IconAliases> => {
  const metaDataFiles = await readAllMetadata(iconsDir, options);

  return Object.entries(metaDataFiles).map(([iconName, metadata]) => {
    const { aliases } = metadata;

    if (!aliases?.length) return [iconName, []];

    const aliasesNames = aliases.map((alias) => (typeof alias === 'string' ? alias : alias.name));

    return [iconName, aliasesNames];
  });
};
