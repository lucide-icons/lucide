import type { LucideIconData as BaseIconData, LucideIconNode as BaseIconNode } from '../types';

// Keep the flat node format in sync with the native branches in Icon.vue.
export type LucideIconNode = [
  tag: 'path' | 'line' | 'polygon' | 'polyline' | 'circle' | 'ellipse' | 'rect',
  attributes: BaseIconNode[1],
];

type WithVaporNodes<T> = {
  [K in keyof T]: K extends 'node' ? LucideIconNode[] : T[K];
};

export type LucideIconData = WithVaporNodes<BaseIconData>;

/** @deprecated Use LucideIconNode instead. */
export type IconNode = LucideIconNode[];
