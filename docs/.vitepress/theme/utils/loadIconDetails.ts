import type { IconEntity } from '../types';

/** Loads everything about one icon, including its icon node, in its own chunk. */
export default async function loadIconDetails(iconName: string) {
  return (await import(`../../data/iconDetails/${iconName}.ts`)).default as IconEntity;
}
