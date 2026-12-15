import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';
import { Severity } from '../../core/incident.models';
import { IncidentDetailComponent } from './incident-detail.component';

@Component({
  selector: 'app-incident-overview', standalone: true,
  imports: [NgClass, NgStyle],
  template: `
    @if (parent.incident(); as incident) {
      <div class="detail-grid"><section class="detail-section"><h3>Incident summary</h3><p>{{ incident.description || 'No description was provided.' }}</p><div class="info-grid"><div><span>Location</span><strong>{{ incident.zone }}</strong></div><div><span>Reported by</span><strong>{{ incident.reportedBy }}</strong></div><div><span>Status</span><strong [ngClass]="{ 'urgent-text': incident.status === 'OPEN' }">{{ incident.status.replace('_', ' ') }}</strong></div><div><span>Checklist progress</span><strong>{{ parent.completedCount() }} / {{ incident.checklist.length }} complete</strong></div></div></section>
      <aside class="detail-section priority-box" [ngStyle]="{ 'border-top-color': incident.severity === 'CRITICAL' ? '#c7423d' : '#d4a650' }"><h3>Set priority</h3><p>Adjust severity as new information arrives.</p><div class="priority-actions">@for (level of severities; track level) { <button type="button" [class.selected]="incident.severity === level" (click)="severityChange.emit(level)">{{ level }}</button> }</div></aside></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentOverviewComponent {
  readonly parent = inject(IncidentDetailComponent);
  readonly severityChange = output<Severity>();
  readonly severities: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
}
