import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ApiDataService } from '../../api/services/api-data.service';
import { AppointmentStorageService } from '../../appointment/services/appointment-storage.service';
import { formatDisplayDate } from '../../appointment/utils/appointment-date.util';
import type { Appointment } from '../../appointment/models/appointment.model';
import type { PatientProfile } from '../../profile/models/patient-profile.model';
import { ProfileStorageService } from '../../profile/services/profile-storage.service';
import type { RegistryPatient } from '../models/registry-patient.model';

const PATIENT_KEY_PREFIX = 'healthcare_patient_profile_';

@Injectable({ providedIn: 'root' })
export class PatientRegistryService {
  private readonly apiData = inject(ApiDataService);
  private readonly appointments = inject(AppointmentStorageService);
  private readonly profiles = inject(ProfileStorageService);

  async getRegistryForDoctor(doctorUserId: string): Promise<RegistryPatient[]> {
    const doctorAppointments = await this.appointments.getForDoctor(doctorUserId);
    const byPatient = new Map<string, Appointment[]>();

    for (const apt of doctorAppointments) {
      const list = byPatient.get(apt.patientId) ?? [];
      list.push(apt);
      byPatient.set(apt.patientId, list);
    }

    const registry: RegistryPatient[] = [];

    for (const [patientId, patientAppointments] of byPatient) {
      const sorted = [...patientAppointments].sort((a, b) =>
        b.scheduledDate.localeCompare(a.scheduledDate),
      );
      const latest = sorted[0];
      const profile = await this.resolveProfile(patientId, latest.patientName);

      registry.push({
        patientId,
        name: profile.personal.name,
        contact: profile.personal.contact,
        age: profile.personal.age,
        gender: profile.personal.gender,
        address: profile.personal.address,
        bloodGroup: profile.medical.bloodGroup,
        allergy: profile.medical.allergy,
        disease: profile.medical.disease,
        medication: profile.medical.medication,
        history: profile.medical.history,
        totalVisits: sorted.length,
        lastVisitDate: latest.scheduledDate,
        lastVisitLabel: formatDisplayDate(latest.scheduledDate),
        lastSpeciality: latest.speciality,
        appointments: sorted,
        profile,
      });
    }

    return registry.sort((a, b) => a.name.localeCompare(b.name));
  }

  private async resolveProfile(patientId: string, displayName: string): Promise<PatientProfile> {
    const stored = this.readStoredProfile(patientId);
    if (stored) {
      return stored;
    }

    const profiles = await firstValueFrom(this.apiData.loadPatientProfiles());
    const fallback = profiles[patientId];
    if (fallback) {
      return fallback;
    }

    const profile = await this.profiles.getPatientProfile(patientId);
    if (!profile.personal.name && displayName) {
      return { ...profile, personal: { ...profile.personal, name: displayName } };
    }
    return profile;
  }

  private readStoredProfile(patientId: string): PatientProfile | null {
    const raw = localStorage.getItem(`${PATIENT_KEY_PREFIX}${patientId}`);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as PatientProfile;
    } catch {
      return null;
    }
  }
}
