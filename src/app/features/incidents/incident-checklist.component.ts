import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { IncidentDetailComponent } from './incident-detail.component';

@Component({
  selector: 'app-incident-checklist', standalone: true,
  template: `
    @if (parent.incident(); as incident) {
      <section class="checklist-section"><div class="section-heading"><div><h3>Response checklist</h3><p>Complete each task as the incident is resolved.</p></div><span class="progress-pill">{{ parent.completedCount() }} of {{ incident.checklist.length }} done</span></div>
        <div class="progress-track"><span [style.width.%]="incident.checklist.length ? parent.completedCount() / incident.checklist.length * 100 : 0"></span></div>
        @for (item of incident.checklist; track item.id) {
          <label class="check-item" [class.completed]="item.completed"><input type="checkbox" [checked]="item.completed" (change)="checklistToggle.emit(item.id)"><span>{{ item.label }}</span><small>{{ item.completed ? 'Done' : 'Pending' }}</small></label>
        }
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentChecklistComponent {
  readonly parent = inject(IncidentDetailComponent);
  readonly checklistToggle = output<string>();
}
