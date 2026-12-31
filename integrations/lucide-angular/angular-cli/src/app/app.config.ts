import type { ApplicationConfig } from '@angular/core';
import {
  LucideCircleExclamationPoint,
  lucideLegacyIcon,
  provideLucideConfig,
  provideLucideIcons,
} from '@lucide/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideLucideConfig({ strokeWidth: 1.5 }),
    provideLucideIcons(
      LucideCircleExclamationPoint,
      lucideLegacyIcon('consumer-line', [['path', { d: 'M4 12h16' }]], ['consumer-dash']),
    ),
  ],
};
