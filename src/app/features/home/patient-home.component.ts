import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AppointmentStorageService } from '../../core/appointment/services/appointment-storage.service';
import { AppointmentStatus } from '../../core/appointment/models/appointment.model';
import { formatDisplayDate } from '../../core/appointment/utils/appointment-date.util';
import { SPECIALITY_OPTIONS } from '../../core/profile/models/profile.constants';
import { AuthService } from '../../core/auth/services/auth.service';
import {
  MOCK_DOCTORS_DIRECTORY,
  SPECIALITY_ICONS,
} from './data/home-mock.data';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-patient-home',
  imports: [HomeShellComponent, RouterLink],
  templateUrl: './patient-home.component.html',
  styleUrls: ['./home-dashboard.shared.css', './patient-home.component.css'],
})
export class PatientHomeComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly appointments = inject(AppointmentStorageService);

  protected readonly specialities = SPECIALITY_OPTIONS;
  protected readonly specialityIcons = SPECIALITY_ICONS;

  protected readonly searchQuery = signal('');
  protected readonly selectedSpeciality = signal<string | null>(null);

  protected readonly stats = signal({
    upcoming: 0,
    completed: 0,
    specialities: SPECIALITY_OPTIONS.length,
    upcomingHint: 'No upcoming visits',
    completedHint: 'No completed visits yet',
    specialitiesHint: 'Departments available to book',
  });

  protected readonly appointmentPreview = signal<
    readonly {
      id: string;
      doctorName: string;
      speciality: string;
      dateLabel: string;
      time: string;
      status: string;
    }[]
  >([]);

  protected readonly username = () => this.auth.session()?.username ?? '';

  ngOnInit(): void {
    const session = this.auth.session();
    if (!session) {
      return;
    }

    const all = this.appointments.getForPatient(session.userId);
    const todayIso = new Date().toISOString().slice(0, 10);

    const upcoming = all.filter(
      (a) =>
        a.scheduledDate >= todayIso &&
        (a.status === AppointmentStatus.Confirmed || a.status === AppointmentStatus.Pending),
    );
    const completed = all.filter((a) => a.status === AppointmentStatus.Completed);

    const nextUpcoming = [...upcoming].sort((a, b) =>
      a.scheduledDate.localeCompare(b.scheduledDate),
    )[0];

    this.stats.set({
      upcoming: upcoming.length,
      completed: completed.length,
      specialities: SPECIALITY_OPTIONS.length,
      upcomingHint: nextUpcoming
        ? `Next: ${formatDisplayDate(nextUpcoming.scheduledDate)} · ${nextUpcoming.timeSlot}`
        : 'Book your first appointment',
      completedHint:
        completed.length > 0
          ? `${completed.length} visit(s) on record`
          : 'Completed visits appear here',
      specialitiesHint: `${SPECIALITY_OPTIONS.length} departments · tap to browse`,
    });

    this.appointmentPreview.set(
      upcoming.slice(0, 4).map((a) => ({
        id: a.id,
        doctorName: a.doctorName,
        speciality: a.speciality,
        dateLabel: formatDisplayDate(a.scheduledDate),
        time: a.timeSlot,
        status: a.status,
      })),
    );
  }

  protected filteredDoctors() {
    const query = this.searchQuery().trim().toLowerCase();
    const speciality = this.selectedSpeciality();
    let doctors = [...MOCK_DOCTORS_DIRECTORY];

    if (speciality) {
      doctors = doctors.filter((d) => d.speciality === speciality);
    }
    if (!query) {
      return doctors;
    }
    return doctors.filter(
      (doctor) =>
        doctor.name.toLowerCase().includes(query) ||
        doctor.speciality.toLowerCase().includes(query) ||
        doctor.area.toLowerCase().includes(query),
    );
  }

  protected onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected filterBySpeciality(name: string): void {
    this.selectedSpeciality.set(name);
    document
      .getElementById('doctors-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected clearSpecialityFilter(): void {
    this.selectedSpeciality.set(null);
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
