import path from 'path';
import fs from 'fs';
import { toPascalCase, writeFile } from '@lucide/helpers';
import deprecationReasonTemplate from '../../utils/deprecationReasonTemplate.ts';
import getExportString from './getExportString.ts';
import type { IconMetadata } from '../../types.ts';
import { type INode } from 'svgson';

interface GenerateAliasesFilesOptions {
  iconNodes: Record<string, INode>;
  outputDirectory: string;
  fileExtension: string;
  iconFileExtension?: string;
  iconMetaData: Record<string, IconMetadata>;
  aliasImportFileExtension: string;
  aliasNamesOnly?: boolean;
  separateAliasesFile?: boolean;
  separateAliasesFileExtension?: string;
  separateAliasesFileIgnore?: string;
  showLog?: boolean;
}

export default async function generateAliasesFiles({
  iconNodes,
  outputDirectory,
  fileExtension,
  iconFileExtension = '.js',
  iconMetaData,
  aliasImportFileExtension,
  aliasNamesOnly = false,
  separateAliasesFile = false,
  separateAliasesFileExtension,
  separateAliasesFileIgnore,
  showLog = true,
}: GenerateAliasesFilesOptions) {
  const iconsDistDirectory = path.join(outputDirectory, `icons`);
  const icons = Object.keys(iconNodes);

  const destinationDirectory = path.join(outputDirectory, 'aliases');

  const aliasFileName = path.basename(`aliases${fileExtension}`);
  const aliasPrefixesFileName = path.basename(`prefixed${fileExtension}`);
  const aliasSuffixFileName = path.basename(`suffixed${fileExtension}`);

  if (!fs.existsSync(destinationDirectory)) {
    fs.mkdirSync(destinationDirectory);
  }

  // Generate Import for Icon VNodes
  const iconAliasContents = await Promise.all(
    icons.map(async (iconName, index) => {
      const componentName = toPascalCase(iconName);

      const iconAliases = iconMetaData[iconName]?.aliases?.map((alias) => {
        if (typeof alias === 'string') {
          return {
            name: alias,
            deprecated: false,
          } as const;
        }
        return alias;
      });

      let aliasFileContent = '';
      let aliasPrefixesFileContent = '';
      let aliasSuffixFileContent = '';

      if ((iconAliases != null && Array.isArray(iconAliases)) || !aliasNamesOnly) {
        if (index > 0 && aliasPrefixesFileContent !== '') {
          aliasPrefixesFileContent += '\n';
        }

        if (index > 0 && aliasSuffixFileContent !== '') {
          aliasSuffixFileContent += '\n';
        }

        if (!aliasNamesOnly) {
          aliasPrefixesFileContent += `// ${componentName} aliases\n`;
          aliasSuffixFileContent += `// ${componentName} aliases\n`;
        }
      }

      if (!aliasNamesOnly) {
        aliasSuffixFileContent += getExportString(
          `${componentName}Icon`,
          iconName,
          aliasImportFileExtension,
        );
        aliasPrefixesFileContent += getExportString(
          `Lucide${componentName}`,
          iconName,
          aliasImportFileExtension,
        );
      }

      if (iconAliases != null && Array.isArray(iconAliases)) {
        const aliasContents = await Promise.all(
          iconAliases.map(async (alias) => {
            const componentNameAlias = toPascalCase(alias.name);
            const deprecationReason = alias.deprecated
              ? deprecationReasonTemplate(alias.deprecationReason, {
                  componentName: toPascalCase(iconName),
                  iconName,
                })
              : '';

            if (separateAliasesFileIgnore?.includes(alias.name)) {
              console.log('Skipped alias file for', alias.name);
            }

            const createSeparateAliasesFile =
              separateAliasesFile && !separateAliasesFileIgnore?.includes(alias.name);

            if (createSeparateAliasesFile) {
              const output = `export { default } from "./${iconName}${
                separateAliasesFileExtension ? iconFileExtension : ''
              }";\n`;
              const location = path.join(
                iconsDistDirectory,
                `${alias.name}${separateAliasesFileExtension ?? iconFileExtension}`,
              );

              await fs.promises.writeFile(location, output, 'utf-8');
            }

            // Don't import the same icon twice
            if (componentName === componentNameAlias) {
              return null;
            }

            const exportFileIcon = createSeparateAliasesFile ? alias.name : iconName;
            let aliasContent = '';
            let aliasPrefixContent = '';
            let aliasSuffixContent = '';

            if (index > 0) {
              aliasContent += '\n';
            }

            aliasContent += `// ${componentName} aliases\n`;
            aliasContent += getExportString(
              componentNameAlias,
              exportFileIcon,
              aliasImportFileExtension,
              alias.deprecated,
              deprecationReason,
            );

            if (!aliasNamesOnly) {
              aliasSuffixContent += getExportString(
                `${componentNameAlias}Icon`,
                exportFileIcon,
                aliasImportFileExtension,
                alias.deprecated,
                deprecationReason,
              );

              aliasPrefixContent += getExportString(
                `Lucide${componentNameAlias}`,
                exportFileIcon,
                aliasImportFileExtension,
                alias.deprecated,
                deprecationReason,
              );
            }

            return { aliasContent, aliasPrefixContent, aliasSuffixContent };
          }),
        );

        for (const content of aliasContents) {
          if (!content) continue;
          aliasFileContent += content.aliasContent;
          aliasPrefixesFileContent += content.aliasPrefixContent;
          aliasSuffixFileContent += content.aliasSuffixContent;
        }
      }

      return { aliasFileContent, aliasPrefixesFileContent, aliasSuffixFileContent };
    }),
  );

  await writeFile(
    `${iconAliasContents.map((entry) => entry.aliasFileContent).join('')}\n`,
    aliasFileName,
    destinationDirectory,
  );

  if (!aliasNamesOnly) {
    await writeFile(
      `${iconAliasContents.map((entry) => entry.aliasPrefixesFileContent).join('')}\n`,
      aliasPrefixesFileName,
      destinationDirectory,
    );
    await writeFile(
      `${iconAliasContents.map((entry) => entry.aliasSuffixFileContent).join('')}\n`,
      aliasSuffixFileName,
      destinationDirectory,
    );
  }

  if (showLog) {
    console.log(`Successfully generated src/aliases/${aliasFileName} file`);
    console.log(`Successfully generated src/aliases/${aliasPrefixesFileName} file`);
    console.log(`Successfully generated src/aliases/${aliasSuffixFileName} file`);
  }
}
