export type SVGProps = Record<string, string | number>;

export type IconNode = [tag: string, attrs: SVGProps][];

export type IconNodeWithChildren = [tag: string, attrs: SVGProps, children: IconNode];

export type IconData = {
  name: string;
  node: IconNode;
  aliases?: string[];
} & ({ size: number } | { width: number; height: number });

export interface ExportTemplate {
  componentName: string;
  iconName: string;
  children: IconNode;
  getSvg: () => Promise<string>;
  deprecated: boolean;
  deprecationReason: string;
  iconData: IconData;
}

export type TemplateFunction = (params: ExportTemplate) => Promise<string>;

export type Path = string;

export type AliasDeprecationReason = 'alias.typo' | 'alias.name' | 'alias.duplicate';

export type AliasDeprecation = {
  name: string;
  deprecated: true;
  deprecationReason: AliasDeprecationReason;
};

export type IconDeprecationReason = 'icon.design' | 'icon.use-case' | '';

export type IconMetadataBase = {
  categories: string[];
  contributors?: string[];
  aliases?: AliasDeprecation[];
  tags: string[];
  'use-cases'?: string[];
  deprecationReason?: IconDeprecationReason;
  deprecated?: boolean;
  toBeRemovedInVersion?: string;
};

export type IconMetadataWithDeprecation = IconMetadataBase & {
  deprecated: true;
  deprecationReason?: IconDeprecationReason;
};

export type IconMetadata = IconMetadataBase | IconMetadataWithDeprecation;
