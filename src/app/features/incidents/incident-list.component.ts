import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IncidentApiService } from '../../core/incident-api.service';
import { Severity } from '../../core/incident.models';
import { PriorityBadgeDirective } from '../../shared/directives/priority-badge.directive';
import { UnlessDirective } from '../../shared/directives/unless.directive';
import { IncidentsShellComponent } from './incidents-shell.component';

@Component({
  selector: 'app-incident-list', standalone: true,
  imports: [RouterLink, NgClass, NgStyle, PriorityBadgeDirective, UnlessDirective],
  template: `
    <section class="panel">
      <div class="section-heading"><div><span class="eyebrow">LIVE WORK QUEUE</span><h2>Incidents</h2></div><span class="muted">{{ shell.filteredIncidents().length }} records</span></div>
      <div class="filter-row" aria-label="Filter by severity">
        @for (severity of severities; track severity) {
          <button type="button" class="filter-chip" [class.selected]="shell.effectiveSeverity() === severity" (click)="shell.selectedSeverity.set(severity)">{{ severity }}</button>
        }
      </div>
      @if (api.loading()) { <p class="notice">Refreshing incidents from the API…</p> }
      @if (api.error()) { <p class="notice offline">API unavailable — showing the local work queue. Changes remain available in this session.</p> }
      <div *appUnless="shell.filteredIncidents().length > 0" class="empty-state">No incidents match this filter.</div>
      <div class="incident-grid">
        @for (incident of shell.filteredIncidents(); track incident.id) {
          <a class="incident-card" [routerLink]="['/incidents', incident.id, 'overview']" [ngClass]="{ 'resolved': incident.status === 'RESOLVED' }" [ngStyle]="{ 'border-left-width': incident.severity === 'CRITICAL' ? '5px' : '1px' }">
            <div class="card-top"><span class="incident-id">{{ incident.id }}</span><span class="badge" [appPriorityBadge]="incident.severity">{{ incident.severity }}</span></div>
            <h3>{{ incident.title }}</h3><p>{{ incident.description }}</p>
            <div class="card-bottom"><span>⌖ {{ incident.zone }}</span><span class="status" [class.open]="incident.status === 'OPEN'">{{ incident.status.replace('_', ' ') }}</span></div>
          </a>
        }
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentListComponent {
  readonly shell = inject(IncidentsShellComponent);
  readonly api = inject(IncidentApiService);
  readonly severities: (Severity | 'ALL')[] = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
}
