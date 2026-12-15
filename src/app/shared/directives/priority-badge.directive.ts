import { Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';
import { Severity } from '../../core/incident.models';

const palette: Record<Severity, { background: string; color: string; border: string }> = {
  LOW: { background: '#e8f5ee', color: '#176344', border: '#b7e5cc' },
  MEDIUM: { background: '#fff4dc', color: '#825515', border: '#f2d59a' },
  HIGH: { background: '#ffede2', color: '#a94317', border: '#f7c5a6' },
  CRITICAL: { background: '#ffe8e7', color: '#a3272b', border: '#f5b8b8' },
};

@Directive({ selector: '[appPriorityBadge]', standalone: true })
export class PriorityBadgeDirective {
  readonly appPriorityBadge = input.required<Severity>();
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  constructor() {
    effect(() => {
      const colors = palette[this.appPriorityBadge()];
      for (const [property, value] of Object.entries(colors)) {
        this.renderer.setStyle(this.host.nativeElement, property, value);
      }
    });
  }
}
