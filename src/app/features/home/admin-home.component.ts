import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AppointmentStatus } from '../../core/appointment/models/appointment.model';
import { AppointmentStorageService } from '../../core/appointment/services/appointment-storage.service';
import { AuthService } from '../../core/auth/services/auth.service';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-admin-home',
  imports: [HomeShellComponent, RouterLink],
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
          <p class="stat-value">{{ totalAppointments() }}</p>
          <p class="stat-hint">Across all facilities</p>
        </article>
        <article class="stat-card stat-card--warning">
          <p class="stat-label">Pending Review</p>
          <p class="stat-value">{{ pendingCount() }}</p>
          <p class="stat-hint">Requires admin action</p>
        </article>
        <article class="stat-card stat-card--neutral">
          <p class="stat-label">Confirmed</p>
          <p class="stat-value">{{ confirmedCount() }}</p>
          <p class="stat-hint">Active bookings</p>
        </article>
      </section>

      <section class="panel">
        <header class="panel-header">
          <div>
            <h2>Appointment list</h2>
            <p>View all appointments across doctors and patients</p>
          </div>
          <a class="panel-link" routerLink="/admin/appointments">View all</a>
        </header>
        <div class="panel-body panel-body--padded">
          <a class="action-card" routerLink="/admin/appointments" style="text-decoration: none">
            <span class="action-icon action-icon--list" aria-hidden="true">AL</span>
            <div class="action-text">
              <h3>All appointments</h3>
              <p>Filter by status, patient, doctor, or speciality</p>
            </div>
          </a>
        </div>
      </section>
    </app-home-shell>
  `,
  styleUrls: ['./home-dashboard.shared.css'],
})
export class AdminHomeComponent {
  private readonly auth = inject(AuthService);
  private readonly appointments = inject(AppointmentStorageService);

  protected readonly username = () => this.auth.session()?.username ?? '';

  protected totalAppointments(): number {
    return this.appointments.getAll().length;
  }

  protected pendingCount(): number {
    return this.appointments.getAll().filter((a) => a.status === AppointmentStatus.Pending).length;
  }

  protected confirmedCount(): number {
    return this.appointments.getAll().filter((a) => a.status === AppointmentStatus.Confirmed)
      .length;
  }
}
