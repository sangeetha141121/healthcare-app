import { Component, inject } from '@angular/core';

import { AuthService } from '../../core/auth/services/auth.service';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-admin-home',
  imports: [HomeShellComponent],
  template: `
    <app-home-shell
      badge="Admin"
      title="Dashboard"
      subtitle="System-wide overview of appointments across all doctors and patients."
      [username]="username()"
    >
      <section class="stats-grid" aria-label="Key metrics">
        <article class="stat-card stat-card--primary">
          <p class="stat-label">Total Appointments</p>
          <p class="stat-value">248</p>
          <p class="stat-hint">Across all facilities</p>
        </article>
        <article class="stat-card stat-card--warning">
          <p class="stat-label">Pending Review</p>
          <p class="stat-value">12</p>
          <p class="stat-hint">Requires admin action</p>
        </article>
        <article class="stat-card stat-card--neutral">
          <p class="stat-label">Active Users</p>
          <p class="stat-value">86</p>
          <p class="stat-hint">Doctors and patients</p>
        </article>
      </section>

      <section class="panel">
        <header class="panel-header">
          <div>
            <h2>Administration</h2>
            <p>Full appointment list and role-based views coming soon</p>
          </div>
        </header>
        <div class="panel-body panel-body--padded">
          <p class="coming-soon-banner" style="margin-top: 0">
            Manage all appointments across doctors and patients. Admin modules will be added in
            upcoming steps.
          </p>
        </div>
      </section>
    </app-home-shell>
  `,
  styleUrls: ['./home-dashboard.shared.css'],
})
export class AdminHomeComponent {
  private readonly auth = inject(AuthService);

  protected readonly username = () => this.auth.session()?.username ?? '';
}
