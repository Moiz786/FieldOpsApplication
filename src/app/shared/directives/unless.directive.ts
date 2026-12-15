import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';

@Directive({ selector: '[appUnless]', standalone: true })
export class UnlessDirective {
  readonly appUnless = input.required<boolean>();
  private readonly template = inject(TemplateRef<unknown>);
  private readonly container = inject(ViewContainerRef);
  private shown = false;

  constructor() {
    effect(() => {
      const shouldShow = !this.appUnless();
      if (shouldShow && !this.shown) this.container.createEmbeddedView(this.template);
      if (!shouldShow && this.shown) this.container.clear();
      this.shown = shouldShow;
    });
  }
}
