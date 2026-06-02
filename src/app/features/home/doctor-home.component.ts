import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AppointmentStorageService } from '../../core/appointment/services/appointment-storage.service';
import { AppointmentStatus } from '../../core/appointment/models/appointment.model';
import { formatDisplayDate } from '../../core/appointment/utils/appointment-date.util';
import { PatientRegistryService } from '../../core/patient-registry/services/patient-registry.service';
import { AuthService } from '../../core/auth/services/auth.service';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-doctor-home',
  imports: [HomeShellComponent, RouterLink],
  templateUrl: './doctor-home.component.html',
  styleUrls: ['./home-dashboard.shared.css', './doctor-home.component.css'],
})
export class DoctorHomeComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly appointments = inject(AppointmentStorageService);
  private readonly registry = inject(PatientRegistryService);

  protected readonly username = () => this.auth.session()?.username ?? '';

  protected readonly stats = signal({
    today: 0,
    pending: 0,
    patients: 0,
    todayHint: '',
    pendingHint: '',
    patientsHint: '',
  });

  protected readonly appointmentPreview = signal<
    readonly {
      id: string;
      patientName: string;
      speciality: string;
      dateLabel: string;
      time: string;
      status: string;
    }[]
  >([]);

  protected readonly patientPreview = signal<
    readonly { patientId: string; name: string; contact: string; lastVisit: string }[]
  >([]);

  ngOnInit(): void {
    void this.loadDashboard();
  }

  protected statusClass(status: string): string {
    return `status-badge status-badge--${status.toLowerCase()}`;
  }

  private async loadDashboard(): Promise<void> {
    const session = this.auth.session();
    if (!session) {
      return;
    }

    const [all, patients] = await Promise.all([
      this.appointments.getForDoctor(session.userId),
      this.registry.getRegistryForDoctor(session.userId),
    ]);

    const todayIso = new Date().toISOString().slice(0, 10);
    const todayList = all.filter((a) => a.scheduledDate === todayIso);
    const pendingList = all.filter((a) => a.status === AppointmentStatus.Pending);

    this.stats.set({
      today: todayList.length,
      pending: pendingList.length,
      patients: patients.length,
      todayHint:
        todayList.length > 0
          ? `${todayList.filter((a) => a.status === AppointmentStatus.Confirmed).length} confirmed today`
          : 'No appointments scheduled today',
      pendingHint:
        pendingList.length > 0 ? 'Requires your review' : 'All appointments confirmed',
      patientsHint:
        patients.length > 0
          ? `${patients.length} patient(s) with visit history`
          : 'Patients appear after bookings',
    });

    this.appointmentPreview.set(
      all.slice(0, 4).map((a) => ({
        id: a.id,
        patientName: a.patientName,
        speciality: a.speciality,
        dateLabel: formatDisplayDate(a.scheduledDate),
        time: a.timeSlot,
        status: a.status,
      })),
    );

    this.patientPreview.set(
      patients.slice(0, 4).map((p) => ({
        patientId: p.patientId,
        name: p.name,
        contact: p.contact,
        lastVisit: p.lastVisitLabel,
      })),
    );
  }
}
