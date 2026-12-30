import type { DefineVaporComponent } from 'vue-vapor';
import type { LucideProps } from '../types';
import type { IconProps } from '../resolveIcon';
import type { LucideIconData } from './types';

declare const Icon: DefineVaporComponent<object, string, LucideProps & IconProps<LucideIconData>>;
export default Icon;
