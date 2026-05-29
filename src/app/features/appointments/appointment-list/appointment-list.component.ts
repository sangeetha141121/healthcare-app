import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/services/auth.service';
import { UserRole } from '../../../core/auth/models/user-role.model';
import {
  AppointmentStatus,
  type Appointment,
} from '../../../core/appointment/models/appointment.model';
import { AppointmentStorageService } from '../../../core/appointment/services/appointment-storage.service';
import { formatDisplayDate } from '../../../core/appointment/utils/appointment-date.util';
import { AppointmentPageShellComponent } from '../appointment-page-shell.component';

type ListRole = 'admin' | 'doctor' | 'patient';

@Component({
  selector: 'app-appointment-list',
  imports: [AppointmentPageShellComponent, RouterLink],
  templateUrl: './appointment-list.component.html',
  styleUrls: ['../appointment.shared.css', '../../home/home-dashboard.shared.css'],
})
export class AppointmentListComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly appointmentStorage = inject(AppointmentStorageService);
  private readonly route = inject(ActivatedRoute);

  protected readonly listRole = signal<ListRole>('patient');
  protected readonly statusFilter = signal<string>('all');
  protected readonly searchQuery = signal('');
  protected readonly showBookedBanner = signal(false);
  protected readonly refreshTick = signal(0);

  protected readonly statusOptions = [
    { value: 'all', label: 'All statuses' },
    { value: AppointmentStatus.Confirmed, label: 'Confirmed' },
    { value: AppointmentStatus.Pending, label: 'Pending' },
    { value: AppointmentStatus.Completed, label: 'Completed' },
    { value: AppointmentStatus.Cancelled, label: 'Cancelled' },
  ];

  protected readonly pageConfig = computed(() => {
    const role = this.listRole();
    if (role === 'admin') {
      return {
        badge: 'Admin',
        title: 'Appointment list',
        subtitle: 'All appointments across doctors and patients in the system.',
        homeLink: '/admin/home',
        breadcrumb: 'All appointments',
        bookLink: '',
        bookLabel: '',
      };
    }
    if (role === 'doctor') {
      return {
        badge: 'Doctor',
        title: 'Appointment list',
        subtitle: 'Appointments scheduled with you and your patients.',
        homeLink: '/doctor/home',
        breadcrumb: 'My appointments',
        bookLink: '',
        bookLabel: '',
      };
    }
    return {
      badge: 'Patient',
      title: 'My appointments',
      subtitle: 'View and track your booked appointments.',
      homeLink: '/patient/home',
      breadcrumb: 'My appointments',
      bookLink: '/patient/appointments/book',
      bookLabel: 'Book appointment',
    };
  });

  protected readonly appointments = computed(() => {
    this.refreshTick();
    const session = this.auth.session();
    if (!session) {
      return [];
    }

    const role = this.listRole();
    let list: Appointment[];

    if (role === 'admin') {
      list = this.appointmentStorage.getAll();
    } else if (role === 'doctor') {
      list = this.appointmentStorage.getForDoctor(session.userId);
    } else {
      list = this.appointmentStorage.getForPatient(session.userId);
    }

    const status = this.statusFilter();
    if (status !== 'all') {
      list = list.filter((a) => a.status === status);
    }

    const query = this.searchQuery().trim().toLowerCase();
    if (query) {
      list = list.filter(
        (a) =>
          a.patientName.toLowerCase().includes(query) ||
          a.doctorName.toLowerCase().includes(query) ||
          a.speciality.toLowerCase().includes(query),
      );
    }

    return [...list].sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));
  });

  ngOnInit(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    if (path.startsWith('admin')) {
      this.listRole.set('admin');
    } else if (path.startsWith('doctor')) {
      this.listRole.set('doctor');
    } else {
      this.listRole.set('patient');
    }

    if (this.route.snapshot.queryParamMap.get('booked') === '1') {
      this.showBookedBanner.set(true);
    }
  }

  protected onStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  protected onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected formatDate(iso: string): string {
    return formatDisplayDate(iso);
  }

  protected statusClass(status: string): string {
    return `status-badge status-badge--${status.toLowerCase()}`;
  }

  protected canUpdateStatus(): boolean {
    return this.listRole() === 'doctor';
  }

  protected onStatusChange(appointment: Appointment, event: Event): void {
    const value = (event.target as HTMLSelectElement).value as Appointment['status'];
    this.appointmentStorage.updateStatus(appointment.id, value);
    this.refreshTick.update((n) => n + 1);
  }
}
