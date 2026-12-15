import { CanActivateFn, CanDeactivateFn } from '@angular/router';

export interface CanLeaveWithDraft { hasUnsavedDraft(): boolean; }

export const shiftAccessGuard: CanActivateFn = () => {
  if (localStorage.getItem('fieldops_shift') !== 'LOCKED') return true;
  window.alert('The shift is locked. Set it to Active before creating an incident.');
  return false;
};

export const unsavedDraftGuard: CanDeactivateFn<CanLeaveWithDraft> = component =>
  !component.hasUnsavedDraft() || window.confirm('Discard your unsaved incident draft?');
