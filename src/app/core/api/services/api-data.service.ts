import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, forkJoin } from 'rxjs';

import type { Appointment, BookableDoctor } from '../../appointment/models/appointment.model';
import type { DayAvailability, DoctorProfile } from '../../profile/models/doctor-profile.model';
import type { PatientProfile } from '../../profile/models/patient-profile.model';
import type { BlockedSlot } from '../../schedule/models/blocked-slot.model';
import { API_ENDPOINTS } from '../api.config';
import type { ApiSpeciality, ApiUser, DoctorsDirectoryEntry } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ApiDataService {
  private readonly http = inject(HttpClient);

  private loaded = false;
  private loadPromise: Promise<void> | null = null;

  private users: ApiUser[] = [];
  private appointments: Appointment[] = [];
  private doctors: BookableDoctor[] = [];
  private doctorsDirectory: DoctorsDirectoryEntry[] = [];
  private doctorAvailability: Record<string, DayAvailability[]> = {};
  private doctorProfiles: Record<string, DoctorProfile> = {};
  private patientProfiles: Record<string, PatientProfile> = {};
  private specialities: ApiSpeciality[] = [];
  private blockedSlotsSeed: Record<string, BlockedSlot[]> = {};

  /** Preloads all JSON fixtures from public/api (APP_INITIALIZER). */
  loadAll(): Promise<void> {
    if (this.loaded) {
      return Promise.resolve();
    }
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = firstValueFrom(
      forkJoin({
        users: this.http.get<ApiUser[]>(API_ENDPOINTS.users),
        appointments: this.http.get<Appointment[]>(API_ENDPOINTS.appointments),
        doctors: this.http.get<BookableDoctor[]>(API_ENDPOINTS.doctors),
        doctorsDirectory: this.http.get<DoctorsDirectoryEntry[]>(API_ENDPOINTS.doctorsDirectory),
        doctorAvailability: this.http.get<Record<string, DayAvailability[]>>(
          API_ENDPOINTS.doctorAvailability,
        ),
        doctorProfiles: this.http.get<Record<string, DoctorProfile>>(API_ENDPOINTS.doctorProfiles),
        patientProfiles: this.http.get<Record<string, PatientProfile>>(
          API_ENDPOINTS.patientProfiles,
        ),
        specialities: this.http.get<ApiSpeciality[]>(API_ENDPOINTS.specialities),
        blockedSlots: this.http.get<Record<string, BlockedSlot[]>>(API_ENDPOINTS.blockedSlots),
      }),
    ).then((data) => {
      this.users = data.users;
      this.appointments = data.appointments;
      this.doctors = data.doctors;
      this.doctorsDirectory = data.doctorsDirectory;
      this.doctorAvailability = data.doctorAvailability;
      this.doctorProfiles = data.doctorProfiles;
      this.patientProfiles = data.patientProfiles;
      this.specialities = data.specialities;
      this.blockedSlotsSeed = data.blockedSlots;
      this.loaded = true;
    });

    return this.loadPromise;
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  getUsers(): readonly ApiUser[] {
    return this.users;
  }

  getAppointments(): readonly Appointment[] {
    return this.appointments;
  }

  getDoctors(): readonly BookableDoctor[] {
    return this.doctors;
  }

  getDoctorsDirectory(): readonly DoctorsDirectoryEntry[] {
    return this.doctorsDirectory;
  }

  getDoctorAvailability(userId: string): DayAvailability[] {
    return this.doctorAvailability[userId] ?? [];
  }

  getDoctorProfile(userId: string): DoctorProfile | undefined {
    return this.doctorProfiles[userId];
  }

  getPatientProfile(userId: string): PatientProfile | undefined {
    return this.patientProfiles[userId];
  }

  getSpecialities(): readonly ApiSpeciality[] {
    return this.specialities;
  }

  getSpecialityNames(): readonly string[] {
    return this.specialities.map((s) => s.name);
  }

  getSpecialityIcon(name: string): string {
    return this.specialities.find((s) => s.name === name)?.icon ?? 'SP';
  }

  getSpecialityIcons(): Record<string, string> {
    return Object.fromEntries(this.specialities.map((s) => [s.name, s.icon]));
  }

  getBlockedSlotsSeed(): Record<string, BlockedSlot[]> {
    return this.blockedSlotsSeed;
  }
}
