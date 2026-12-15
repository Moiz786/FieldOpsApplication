import { Routes } from '@angular/router';
import { shiftAccessGuard, unsavedDraftGuard } from '../../core/incident.guards';
import { IncidentsShellComponent } from './incidents-shell.component';

export const INCIDENT_ROUTES: Routes = [
  {
    path: '', component: IncidentsShellComponent,
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./incident-list.component').then(m => m.IncidentListComponent) },
      { path: 'new', canActivate: [shiftAccessGuard], canDeactivate: [unsavedDraftGuard], loadComponent: () => import('./incident-form.component').then(m => m.IncidentFormComponent) },
      {
        path: ':id', loadComponent: () => import('./incident-detail.component').then(m => m.IncidentDetailComponent),
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'overview' },
          { path: 'overview', loadComponent: () => import('./incident-overview.component').then(m => m.IncidentOverviewComponent) },
          { path: 'checklist', loadComponent: () => import('./incident-checklist.component').then(m => m.IncidentChecklistComponent) },
        ],
      },
    ],
  },
];
