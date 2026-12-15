import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ShiftStateService } from './core/shift-state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/incidents"><span class="brand-mark">✳</span><span>FieldOps <small>WORKBENCH</small></span></a>
      <nav aria-label="Main navigation">
        <a routerLink="/incidents" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Incidents</a>
        <a routerLink="/incidents/new" routerLinkActive="active">New incident</a>
      </nav>
      <button class="shift-switch" type="button" (click)="shift.toggle()" [attr.aria-label]="'Shift status: ' + shift.status() + '. Toggle shift'">
        <span class="status-dot" [class.locked]="shift.status() === 'LOCKED'"></span> Shift {{ shift.status() }}
      </button>
    </header>
    <main><router-outlet /></main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent { readonly shift = inject(ShiftStateService); }
