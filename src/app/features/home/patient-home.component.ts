import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SPECIALITY_OPTIONS } from '../../core/profile/models/profile.constants';
import { AuthService } from '../../core/auth/services/auth.service';
import {
  MOCK_DOCTORS_DIRECTORY,
  MOCK_PATIENT_APPOINTMENTS,
  PATIENT_DASHBOARD_STATS,
  SPECIALITY_ICONS,
} from './data/home-mock.data';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-patient-home',
  imports: [HomeShellComponent, RouterLink],
  templateUrl: './patient-home.component.html',
  styleUrls: ['./home-dashboard.shared.css', './patient-home.component.css'],
})
export class PatientHomeComponent {
  private readonly auth = inject(AuthService);

  protected readonly stats = PATIENT_DASHBOARD_STATS;
  protected readonly specialities = SPECIALITY_OPTIONS;
  protected readonly appointments = MOCK_PATIENT_APPOINTMENTS;
  protected readonly specialityIcons = SPECIALITY_ICONS;

  protected readonly searchQuery = signal('');

  protected readonly filteredDoctors = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return MOCK_DOCTORS_DIRECTORY;
    }
    return MOCK_DOCTORS_DIRECTORY.filter(
      (doctor) =>
        doctor.name.toLowerCase().includes(query) ||
        doctor.speciality.toLowerCase().includes(query) ||
        doctor.area.toLowerCase().includes(query),
    );
  });

  protected readonly username = () => this.auth.session()?.username ?? '';

  protected onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  protected specialityIcon(name: string): string {
    return this.specialityIcons[name] ?? 'SP';
  }

  protected doctorInitials(name: string): string {
    return name
      .replace('Dr. ', '')
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  protected statusClass(status: string): string {
    return `status-badge status-badge--${status.toLowerCase()}`;
  }
}
