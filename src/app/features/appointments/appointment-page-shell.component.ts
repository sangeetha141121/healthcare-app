import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-appointment-page-shell',
  imports: [RouterLink],
  template: `
    <div class="appt-layout">
      <header class="appt-topbar">
        <a class="brand-mark" routerLink="/login" aria-label="Healthcare Portal home">
          <span class="brand-icon" aria-hidden="true">+</span>
          <span class="brand-text">Healthcare Portal</span>
        </a>
        <nav class="appt-breadcrumb" aria-label="Breadcrumb">
          <a [routerLink]="homeLink()">Dashboard</a>
          <span class="breadcrumb-sep" aria-hidden="true">/</span>
          <span aria-current="page">{{ breadcrumbCurrent() }}</span>
        </nav>
      </header>

      <main class="appt-main">
        <div class="appt-container">
          <header class="appt-hero">
            <div class="appt-hero-text">
              @if (badge()) {
                <span class="appt-badge">{{ badge() }}</span>
              }
              <h1>{{ title() }}</h1>
              <p class="appt-subtitle">{{ subtitle() }}</p>
            </div>
            @if (actionLink()) {
              <a class="btn-ghost" [routerLink]="actionLink()">{{ actionLabel() }}</a>
            }
          </header>
          <ng-content />
        </div>
      </main>
    </div>
  `,
  styleUrl: './appointment-page-shell.component.css',
})
export class AppointmentPageShellComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly homeLink = input.required<string>();
  readonly badge = input<string>('');
  readonly breadcrumbCurrent = input<string>('Appointments');
  readonly actionLink = input<string>('');
  readonly actionLabel = input<string>('');
}
