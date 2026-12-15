import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { Incident, NewIncidentDraft, Severity } from './incident.models';

const seed: Incident[] = [
  { id: 'INC-1042', title: 'Pump station pressure anomaly', zone: 'North Pump Station', reportedBy: 'Amara Patel', description: 'Discharge pressure is fluctuating outside the normal operating range. Inspect valves and sensor calibration.', severity: 'CRITICAL', status: 'OPEN', createdAt: '2026-12-15T07:40:00Z', checklist: [{ id: 'a', label: 'Isolate and inspect the pressure line', completed: true }, { id: 'b', label: 'Verify sensor calibration', completed: false }, { id: 'c', label: 'Record a follow-up reading', completed: false }] },
  { id: 'INC-1041', title: 'Conveyor belt vibration', zone: 'Assembly Line B', reportedBy: 'Noah Kim', description: 'Elevated vibration recorded near the drive motor during the morning shift.', severity: 'HIGH', status: 'IN_PROGRESS', createdAt: '2026-12-14T10:15:00Z', checklist: [{ id: 'a', label: 'Inspect motor mountings', completed: true }, { id: 'b', label: 'Check belt tension', completed: false }] },
  { id: 'INC-1040', title: 'Replace warehouse light fitting', zone: 'Warehouse East', reportedBy: 'Sofia Reyes', description: 'Aisle 4 lighting is intermittent. Replace the fitting during the next maintenance window.', severity: 'LOW', status: 'RESOLVED', createdAt: '2026-12-13T13:05:00Z', checklist: [{ id: 'a', label: 'Replace fitting', completed: true }, { id: 'b', label: 'Confirm lighting levels', completed: true }] },
];

@Injectable({ providedIn: 'root' })
export class IncidentApiService {
  private readonly http = inject(HttpClient);
  private readonly fallback = signal<Incident[]>(seed);
  private readonly localChanges = signal<Record<string, Incident>>({});

  readonly remote = rxResource<Incident[], void>({
    stream: () => this.http.get<Incident[]>('/api/incidents'),
  });
  readonly incidents = computed(() => {
    const base = this.remote.hasValue() ? this.remote.value() : this.fallback();
    const changes = this.localChanges();
    const ids = new Set(base.map(incident => incident.id));
    return [...base.map(incident => changes[incident.id] ?? incident), ...Object.values(changes).filter(incident => !ids.has(incident.id))];
  });
  readonly loading = this.remote.isLoading;
  readonly error = this.remote.error;

  incident(id: string): Incident | undefined { return this.incidents().find(item => item.id === id); }

  async create(draft: NewIncidentDraft): Promise<Incident> {
    const local: Incident = { ...draft, id: `INC-${Date.now()}`, status: 'OPEN', createdAt: new Date().toISOString(), checklist: [
      { id: 'inspect', label: 'Inspect and secure the area', completed: false },
      { id: 'diagnose', label: 'Diagnose the root cause', completed: false },
      { id: 'resolve', label: 'Complete repair and verify', completed: false },
    ] };
    let created = local;
    try { created = await firstValueFrom(this.http.post<Incident>('/api/incidents', draft)); }
    catch { /* Offline mode keeps the local incident. */ }
    this.remember(created);
    this.remote.reload();
    return created;
  }

  async updateSeverity(id: string, severity: Severity): Promise<void> {
    await this.patch(id, { severity });
  }

  async toggleChecklist(id: string, itemId: string): Promise<void> {
    const incident = this.incident(id);
    if (!incident) return;
    const checklist = incident.checklist.map(item => item.id === itemId ? { ...item, completed: !item.completed } : item);
    await this.patch(id, { checklist });
  }

  private async patch(id: string, changes: Partial<Incident>): Promise<void> {
    const current = this.incident(id);
    if (!current) return;
    const updated = { ...current, ...changes };
    this.remember(updated);
    try {
      const saved = await firstValueFrom(this.http.patch<Incident>(`/api/incidents/${encodeURIComponent(id)}`, changes));
      this.remember(saved);
    } catch { /* Optimistic local change remains available offline. */ }
    this.remote.reload();
  }

  private remember(incident: Incident): void {
    this.localChanges.update(changes => ({ ...changes, [incident.id]: incident }));
    this.fallback.update(items => items.some(item => item.id === incident.id)
      ? items.map(item => item.id === incident.id ? incident : item)
      : [incident, ...items]);
  }
}
