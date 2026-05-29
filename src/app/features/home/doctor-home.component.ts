import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/services/auth.service';
import {
  DOCTOR_DASHBOARD_STATS,
  MOCK_DOCTOR_APPOINTMENTS,
  MOCK_DOCTOR_PATIENTS,
} from './data/home-mock.data';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-doctor-home',
  imports: [HomeShellComponent, RouterLink],
  templateUrl: './doctor-home.component.html',
  styleUrls: ['./home-dashboard.shared.css', './doctor-home.component.css'],
})
export class DoctorHomeComponent {
  private readonly auth = inject(AuthService);

  protected readonly stats = DOCTOR_DASHBOARD_STATS;
  protected readonly appointments = MOCK_DOCTOR_APPOINTMENTS;
  protected readonly patients = MOCK_DOCTOR_PATIENTS;

  protected readonly username = () => this.auth.session()?.username ?? '';

  protected statusClass(status: string): string {
    return `status-badge status-badge--${status.toLowerCase()}`;
  }
}
