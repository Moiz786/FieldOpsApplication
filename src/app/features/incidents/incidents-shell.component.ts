import { ChangeDetectionStrategy, Component, computed, inject, model } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { IncidentApiService } from '../../core/incident-api.service';
import { Severity } from '../../core/incident.models';

@Component({
  selector: 'app-incidents-shell', standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <section class="workspace-header">
      <div><span class="eyebrow">OPERATIONS CENTER / INCIDENTS</span><h1>Incident & maintenance workbench</h1><p>Track issues, coordinate response, and keep every task moving.</p></div>
      <a class="button primary" routerLink="/incidents/new">+ New incident</a>
    </section>
    <section class="metrics" aria-label="Incident summary">
      <div class="metric"><span>Total incidents</span><strong>{{ api.incidents().length }}</strong><small>Across all zones</small></div>
      <div class="metric"><span>Open issues</span><strong>{{ openCount() }}</strong><small>Require attention</small></div>
      <div class="metric"><span>Critical priority</span><strong>{{ criticalCount() }}</strong><small>Escalate immediately</small></div>
      <div class="metric"><span>Visible in filter</span><strong>{{ filteredIncidents().length }}</strong><small>{{ effectiveSeverity() }}</small></div>
    </section>
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentsShellComponent {
  readonly api = inject(IncidentApiService);
  readonly selectedSeverity = model<Severity | 'ALL'>('ALL');
  readonly effectiveSeverity = computed(() => this.selectedSeverity() ?? 'ALL');
  readonly filteredIncidents = computed(() => this.api.incidents().filter(item => this.effectiveSeverity() === 'ALL' || item.severity === this.effectiveSeverity()));
  readonly openCount = computed(() => this.api.incidents().filter(item => item.status !== 'RESOLVED').length);
  readonly criticalCount = computed(() => this.api.incidents().filter(item => item.severity === 'CRITICAL' && item.status !== 'RESOLVED').length);
}
