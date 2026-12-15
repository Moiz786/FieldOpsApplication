import { ChangeDetectionStrategy, Component, computed, inject, input, OutputRef, OutputRefSubscription } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { IncidentApiService } from '../../core/incident-api.service';
import { Severity } from '../../core/incident.models';
import { PriorityBadgeDirective } from '../../shared/directives/priority-badge.directive';

@Component({
  selector: 'app-incident-detail', standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, PriorityBadgeDirective, DatePipe],
  template: `
    <section class="panel detail-panel">
      <a class="text-link" routerLink="/incidents">← All incidents</a>
      @if (incident(); as item) {
        <div class="detail-heading"><div><span class="eyebrow">{{ item.id }} / {{ item.zone }}</span><h2>{{ item.title }}</h2><p>Reported by {{ item.reportedBy }} · {{ item.createdAt | date:'mediumDate' }}</p></div><span class="badge" [appPriorityBadge]="item.severity">{{ item.severity }}</span></div>
        <nav class="tabs" aria-label="Incident details"><a routerLink="overview" routerLinkActive="active">Overview</a><a routerLink="checklist" routerLinkActive="active">Checklist <span>{{ completedCount() }}/{{ item.checklist.length }}</span></a></nav>
        <router-outlet (activate)="connectChild($event)" (deactivate)="disconnectChild()" />
      } @else { <div class="empty-state">Incident not found. <a routerLink="/incidents">Return to the work queue</a>.</div> }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentDetailComponent {
  private readonly api = inject(IncidentApiService);
  readonly id = input.required<string>();
  readonly incident = computed(() => this.api.incident(this.id()));
  readonly completedCount = computed(() => this.incident()?.checklist.filter(item => item.completed).length ?? 0);
  private childSubscription?: OutputRefSubscription;

  connectChild(child: unknown): void {
    this.disconnectChild();
    const routed = child as { severityChange?: OutputRef<Severity>; checklistToggle?: OutputRef<string> };
    if (routed.severityChange) {
      this.childSubscription = routed.severityChange.subscribe(severity => void this.api.updateSeverity(this.id(), severity));
    } else if (routed.checklistToggle) {
      this.childSubscription = routed.checklistToggle.subscribe(itemId => void this.api.toggleChecklist(this.id(), itemId));
    }
  }

  disconnectChild(): void { this.childSubscription?.unsubscribe(); this.childSubscription = undefined; }
}
