import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ShiftStateService {
  readonly status = signal<'ACTIVE' | 'LOCKED'>(localStorage.getItem('fieldops_shift') === 'LOCKED' ? 'LOCKED' : 'ACTIVE');
  toggle(): void {
    const next = this.status() === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    localStorage.setItem('fieldops_shift', next);
    this.status.set(next);
  }
}
