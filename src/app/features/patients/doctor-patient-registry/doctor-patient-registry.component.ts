import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { formatDisplayDate } from '../../../core/appointment/utils/appointment-date.util';
import type { RegistryPatient } from '../../../core/patient-registry/models/registry-patient.model';
import { PatientRegistryService } from '../../../core/patient-registry/services/patient-registry.service';
import { AuthService } from '../../../core/auth/services/auth.service';
import { AppointmentPageShellComponent } from '../../appointments/appointment-page-shell.component';

@Component({
  selector: 'app-doctor-patient-registry',
  imports: [AppointmentPageShellComponent],
  templateUrl: './doctor-patient-registry.component.html',
  styleUrls: [
    '../../appointments/appointment.shared.css',
    '../../home/home-dashboard.shared.css',
    './doctor-patient-registry.component.css',
  ],
})
export class DoctorPatientRegistryComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly registryService = inject(PatientRegistryService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly searchQuery = signal('');
  protected readonly selectedPatientId = signal<string | null>(null);
  protected readonly allPatients = signal<readonly RegistryPatient[]>([]);

  protected readonly filteredPatients = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const list = this.allPatients();
    if (!query) {
      return list;
    }
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.contact.toLowerCase().includes(query) ||
        p.bloodGroup.toLowerCase().includes(query) ||
        p.lastSpeciality.toLowerCase().includes(query),
    );
  });

  protected readonly selectedPatient = computed(() => {
    const id = this.selectedPatientId();
    return this.allPatients().find((p) => p.patientId === id) ?? null;
  });

  ngOnInit(): void {
    void this.loadPatients();
  }

  protected onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected selectPatient(patient: RegistryPatient): void {
    this.selectedPatientId.set(patient.patientId);
  }

  protected formatDate(iso: string): string {
    return formatDisplayDate(iso);
  }

  protected statusClass(status: string): string {
    return `status-badge status-badge--${status.toLowerCase()}`;
  }

  protected genderLabel(gender: string): string {
    return gender.charAt(0).toUpperCase() + gender.slice(1);
  }

  protected patientInitials(name: string): string {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  private async loadPatients(): Promise<void> {
    const session = this.auth.session();
    if (!session) {
      void this.router.navigateByUrl('/login');
      return;
    }

    const patients = await this.registryService.getRegistryForDoctor(session.userId);
    this.allPatients.set(patients);

    const patientParam = this.route.snapshot.queryParamMap.get('patient');
    if (patientParam && patients.some((p) => p.patientId === patientParam)) {
      this.selectedPatientId.set(patientParam);
    } else if (patients.length > 0) {
      this.selectedPatientId.set(patients[0].patientId);
    }
  }
}
