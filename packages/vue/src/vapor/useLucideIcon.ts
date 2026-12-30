import { computed, useAttrs } from 'vue';
import { useLucideProps } from '../context';
import { resolveIcon } from '../resolveIcon';
import type { LucideIconData } from '../types';

export function useIconAttrs(getIcon: () => LucideIconData | undefined) {
  const attrs = useAttrs();
  const context = useLucideProps();
  return computed(() => {
    // Vapor applies bindings after cloning the SVG. Even undefined innerHTML clears its children.
    const { innerHTML, textContent, ...props } = attrs;
    return resolveIcon({ ...props, icon: getIcon() }, context);
  });
}

// The generated SFC already contains the shapes.
export function useLucideIcon(metadata: Pick<LucideIconData, 'name' | 'size' | 'aliases'>) {
  const icon = { ...metadata, node: [] };
  return useIconAttrs(() => icon);
}
