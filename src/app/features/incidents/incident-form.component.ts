import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { IncidentApiService } from '../../core/incident-api.service';
import { CanLeaveWithDraft } from '../../core/incident.guards';
import { NewIncidentDraft, Severity } from '../../core/incident.models';

@Component({
  selector: 'app-incident-form', standalone: true,
  imports: [FormField, RouterLink],
  template: `
    <section class="panel form-panel">
      <div class="section-heading"><div><span class="eyebrow">NEW WORK ORDER</span><h2>Report an incident</h2><p>Capture the essentials so the next shift can take action.</p></div><a class="text-link" routerLink="/incidents">← Back to incidents</a></div>
      <form (submit)="submit($event)" novalidate>
        <div class="form-grid">
          <label class="field full"><span>Incident title <b>*</b></span><input type="text" placeholder="e.g. Compressor temperature spike" [formField]="incidentForm.title" />
            @if (incidentForm.title().touched() && incidentForm.title().invalid()) { <small class="error">Title is required and must contain at least 4 characters.</small> }
          </label>
          <label class="field"><span>Zone / location <b>*</b></span><input type="text" placeholder="e.g. Plant 2, Bay A" [formField]="incidentForm.zone" />
            @if (incidentForm.zone().touched() && incidentForm.zone().invalid()) { <small class="error">A zone is required.</small> }
          </label>
          <label class="field"><span>Reported by <b>*</b></span><input type="text" placeholder="Your name" [formField]="incidentForm.reportedBy" />
            @if (incidentForm.reportedBy().touched() && incidentForm.reportedBy().invalid()) { <small class="error">Reporter name is required.</small> }
          </label>
          <label class="field"><span>Severity</span><select [formField]="incidentForm.severity">@for (level of severities; track level) { <option [value]="level">{{ level }}</option> }</select></label>
          <label class="field full"><span>Description</span><textarea rows="5" placeholder="What happened, and what needs attention?" [formField]="incidentForm.description"></textarea></label>
        </div>
        @if (submitError()) { <p class="error">{{ submitError() }}</p> }
        <div class="form-actions"><a class="button subtle" routerLink="/incidents">Cancel</a><button class="button primary" type="submit" [disabled]="saving()">{{ saving() ? 'Creating…' : 'Create incident' }}</button></div>
      </form>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentFormComponent implements CanLeaveWithDraft {
  private readonly api = inject(IncidentApiService);
  private readonly router = inject(Router);
  readonly draft = signal<NewIncidentDraft>({ title: '', zone: '', reportedBy: '', description: '', severity: 'MEDIUM' });
  readonly incidentForm = form(this.draft, path => {
    required(path.title);
    minLength(path.title, 4);
    required(path.zone);
    required(path.reportedBy);
  });
  readonly severities: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  readonly saving = signal(false);
  readonly submitError = signal('');
  private submitted = false;

  hasUnsavedDraft(): boolean {
    const value = this.draft();
    return !this.submitted && [value.title, value.zone, value.reportedBy, value.description].some(text => text.trim().length > 0);
  }

  async submit(event: Event): Promise<void> {
    event.preventDefault();
    this.incidentForm.title().markAsTouched();
    this.incidentForm.zone().markAsTouched();
    this.incidentForm.reportedBy().markAsTouched();
    if (this.incidentForm().invalid() || this.saving()) return;
    this.saving.set(true);
    this.submitError.set('');
    try {
      const created = await this.api.create(this.draft());
      this.submitted = true;
      await this.router.navigate(['/incidents', created.id, 'overview']);
    } catch {
      this.submitError.set('Could not create the incident. Please try again.');
    } finally { this.saving.set(false); }
  }
}
