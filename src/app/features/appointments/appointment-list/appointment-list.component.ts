import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/services/auth.service';
import { UserRole } from '../../../core/auth/models/user-role.model';
import {
  AppointmentStatus,
  type Appointment,
} from '../../../core/appointment/models/appointment.model';
import { AppointmentStorageService } from '../../../core/appointment/services/appointment-storage.service';
import {
  applyViewFilter,
  VIEW_FILTER_LABELS,
  type AppointmentViewFilter,
} from '../../../core/appointment/utils/appointment-filter.util';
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
  protected readonly viewFilter = signal<AppointmentViewFilter>('all');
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

  protected readonly allAppointments = signal<Appointment[]>([]);

  protected readonly pageConfig = computed(() => {
    const role = this.listRole();
    const filter = this.viewFilter();
    const filterLabel = VIEW_FILTER_LABELS[filter];

    if (role === 'admin') {
      return {
        badge: 'Admin',
        title: filter === 'all' ? 'Appointment list' : filterLabel,
        subtitle:
          filter === 'all'
            ? 'All appointments across doctors and patients in the system.'
            : `Showing ${filterLabel.toLowerCase()} across the system.`,
        homeLink: '/admin/home',
        breadcrumb: filter === 'all' ? 'All appointments' : filterLabel,
        bookLink: '',
        bookLabel: '',
      };
    }
    if (role === 'doctor') {
      return {
        badge: 'Doctor',
        title: filter === 'all' ? 'Appointment list' : filterLabel,
        subtitle:
          filter === 'all'
            ? 'Appointments scheduled with you and your patients.'
            : `Showing ${filterLabel.toLowerCase()} from your panel.`,
        homeLink: '/doctor/home',
        breadcrumb: filter === 'all' ? 'My appointments' : filterLabel,
        bookLink: '',
        bookLabel: '',
      };
    }
    return {
      badge: 'Patient',
      title: filter === 'all' ? 'My appointments' : filterLabel,
      subtitle:
        filter === 'all'
          ? 'View and track your booked appointments.'
          : `Showing your ${filterLabel.toLowerCase()}.`,
      homeLink: '/patient/home',
      breadcrumb: filter === 'all' ? 'My appointments' : filterLabel,
      bookLink: '/patient/appointments/book',
      bookLabel: 'Book appointment',
    };
  });

  protected readonly activeFilterLabel = computed(() => {
    const filter = this.viewFilter();
    return filter === 'all' ? null : VIEW_FILTER_LABELS[filter];
  });

  protected readonly appointments = computed(() => {
    this.refreshTick();
    let list = [...this.allAppointments()];
    list = applyViewFilter(list, this.viewFilter(), new Date().toISOString().slice(0, 10));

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

    const params = this.route.snapshot.queryParamMap;
    if (params.get('booked') === '1') {
      this.showBookedBanner.set(true);
    }

    const filter = params.get('filter') as AppointmentViewFilter | null;
    if (filter && filter in VIEW_FILTER_LABELS) {
      this.viewFilter.set(filter);
    }

    const status = params.get('status');
    if (status) {
      this.statusFilter.set(status);
    } else if (filter === 'pending') {
      this.statusFilter.set(AppointmentStatus.Pending);
    }

    void this.loadAppointments();
  }

  private async loadAppointments(): Promise<void> {
    const session = this.auth.session();
    if (!session) {
      return;
    }

    const role = this.listRole();
    let list: Appointment[];

    if (role === 'admin') {
      list = await this.appointmentStorage.getAll();
    } else if (role === 'doctor') {
      list = await this.appointmentStorage.getForDoctor(session.userId);
    } else {
      list = await this.appointmentStorage.getForPatient(session.userId);
    }

    this.allAppointments.set(list);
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
    void this.appointmentStorage.updateStatus(appointment.id, value).then(() => {
      void this.loadAppointments();
      this.refreshTick.update((n) => n + 1);
    });
  }
}
