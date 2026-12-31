import { Component } from '@angular/core';
import { IconShowcase } from './icon-showcase';

@Component({
  selector: 'app-root',
  template: '<app-icon-showcase />',
  imports: [IconShowcase],
})
export class App {}
