import type { DefineVaporComponent } from 'vue-vapor';
import { toLucideIconData } from '@lucide/shared';
import type { LucideProps } from '../types';
import type { LucideIconData, LucideIconNode } from './types';
import Icon from './Icon.vue';

export type LucideIcon = DefineVaporComponent<object, string, LucideProps>;

// Snapshot the compiled options before Vue caches normalized props on the public Icon.
const baseIcon = { ...Icon };

function createLucideIcon(icon: LucideIconData): LucideIcon;
function createLucideIcon(iconName: string, iconNode: LucideIconNode[]): LucideIcon;
function createLucideIcon(data: LucideIconData | string, node: LucideIconNode[] = []): LucideIcon {
  const icon = typeof data === 'string' ? toLucideIconData(data, node) : data;
  // The compiled setup reads attrs and slots from this instance. Only its data is fixed.
  return {
    ...baseIcon,
    setup(_props, context) {
      return baseIcon.setup!({ icon }, context);
    },
  } as LucideIcon;
}

export default createLucideIcon;
