import { Component, computed, signal } from '@angular/core';
import {
  LucideCamera,
  LucideCircle,
  LucideCircleCheck,
  LucideCircleX,
  LucideDroplet,
  LucideDynamicIcon,
  LucideHouse,
} from '@lucide/angular';
import { ProvidedIcon } from './provided-icon';

@Component({
  selector: 'app-icon-showcase',
  template: `
    <main aria-label="Lucide integration">
      <svg
        lucideCamera
        data-testid="static-icon"
      ></svg>
      <svg
        lucideDroplet
        data-testid="custom-icon"
        class="consumer-icon"
        color="red"
        [size]="48"
        [strokeWidth]="4"
        [nonScalingStroke]="true"
      ></svg>
      <app-provided-icon />
      <svg
        lucideIcon="circle-exclamation-point"
        data-testid="canonical-icon"
      ></svg>
      <svg
        lucideIcon="alert-circle"
        data-testid="alias-icon"
      ></svg>
      <svg
        lucideIcon="consumer-line"
        data-testid="icon-node-icon"
      ></svg>
      <svg
        lucideCircle
        aria-label="Labelled circle"
        data-testid="labelled-icon"
      ></svg>
      <svg
        lucideHouse
        role="img"
        title="This is my house"
        data-testid="titled-icon"
      ></svg>
      <button
        type="button"
        (click)="toggle()"
      >
        <svg
          [lucideIcon]="icon()"
          data-testid="dynamic-icon"
        ></svg>
        Toggle
      </button>
    </main>
  `,
  imports: [
    LucideCamera,
    LucideCircle,
    LucideDroplet,
    LucideDynamicIcon,
    LucideHouse,
    ProvidedIcon,
  ],
})
export class IconShowcase {
  private readonly checked = signal(true);
  protected readonly icon = computed(() => (this.checked() ? LucideCircleCheck : LucideCircleX));

  protected toggle() {
    this.checked.update((checked) => !checked);
  }
}
