import { Component } from '@angular/core';
import { LucideHouse, provideLucideConfig } from '@lucide/angular';

@Component({
  selector: 'app-provided-icon',
  template: '<svg lucideHouse data-testid="provider-icon"></svg>',
  imports: [LucideHouse],
  providers: [provideLucideConfig({ color: 'purple', size: 32, strokeWidth: 3 })],
})
export class ProvidedIcon {}
