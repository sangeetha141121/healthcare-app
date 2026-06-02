import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, shareReplay, tap } from 'rxjs';

import type { Appointment, BookableDoctor } from '../../appointment/models/appointment.model';
import type { AuthResponse } from '../../auth/models/auth-response.model';
import type { LoginCredentials } from '../../auth/models/login-credentials.model';
import type { DayAvailability, DoctorProfile } from '../../profile/models/doctor-profile.model';
import type { PatientProfile } from '../../profile/models/patient-profile.model';
import type { BlockedSlot } from '../../schedule/models/blocked-slot.model';
import { API_ENDPOINTS } from '../api.config';
import type { ApiSpeciality, ApiUser, DoctorsDirectoryEntry } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ApiDataService {
  private readonly http = inject(HttpClient);
  private readonly loaders = new Map<string, Observable<unknown>>();

  /** Fetches and caches a resource on first use; subsequent calls reuse the same response. */
  private load<T>(key: string, url: string): Observable<T> {
    if (!this.loaders.has(key)) {
      this.loaders.set(key, this.http.get<T>(url).pipe(shareReplay(1)));
    }
    return this.loaders.get(key) as Observable<T>;
  }

  invalidateCache(...keys: string[]): void {
    keys.forEach((key) => this.loaders.delete(key));
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(API_ENDPOINTS.authLogin, credentials);
  }

  loadUsers(): Observable<ApiUser[]> {
    return this.load('users', API_ENDPOINTS.users);
  }

  loadAppointments(): Observable<Appointment[]> {
    return this.load('appointments', API_ENDPOINTS.appointments);
  }

  createAppointment(
    body: Omit<Appointment, 'id' | 'createdAt'> & { status?: Appointment['status'] },
  ): Observable<Appointment> {
    return this.http.post<Appointment>(API_ENDPOINTS.appointments, body).pipe(
      tap(() => this.invalidateCache('appointments')),
    );
  }

  updateAppointmentStatus(id: string, status: Appointment['status']): Observable<Appointment> {
    return this.http.patch<Appointment>(`${API_ENDPOINTS.appointments}/${id}`, { status }).pipe(
      tap(() => this.invalidateCache('appointments')),
    );
  }

  loadDoctors(): Observable<BookableDoctor[]> {
    return this.load('doctors', API_ENDPOINTS.doctors);
  }

  loadDoctorsDirectory(): Observable<DoctorsDirectoryEntry[]> {
    return this.load('doctorsDirectory', API_ENDPOINTS.doctorsDirectory);
  }

  loadDoctorAvailability(): Observable<Record<string, DayAvailability[]>> {
    return this.load('doctorAvailability', API_ENDPOINTS.doctorAvailability);
  }

  loadDoctorProfiles(): Observable<Record<string, DoctorProfile>> {
    return this.load('doctorProfiles', API_ENDPOINTS.doctorProfiles);
  }

  loadDoctorProfile(userId: string): Observable<DoctorProfile> {
    return this.http.get<DoctorProfile>(API_ENDPOINTS.doctorProfile(userId));
  }

  saveDoctorProfile(userId: string, profile: DoctorProfile): Observable<DoctorProfile> {
    return this.http.put<DoctorProfile>(API_ENDPOINTS.doctorProfile(userId), profile).pipe(
      tap(() => this.invalidateCache('doctorProfiles')),
    );
  }

  loadPatientProfiles(): Observable<Record<string, PatientProfile>> {
    return this.load('patientProfiles', API_ENDPOINTS.patientProfiles);
  }

  loadPatientProfile(userId: string): Observable<PatientProfile> {
    return this.http.get<PatientProfile>(API_ENDPOINTS.patientProfile(userId));
  }

  savePatientProfile(userId: string, profile: PatientProfile): Observable<PatientProfile> {
    return this.http.put<PatientProfile>(API_ENDPOINTS.patientProfile(userId), profile).pipe(
      tap(() => this.invalidateCache('patientProfiles')),
    );
  }

  loadSpecialities(): Observable<ApiSpeciality[]> {
    return this.load('specialities', API_ENDPOINTS.specialities);
  }

  loadBlockedSlots(): Observable<Record<string, BlockedSlot[]>> {
    return this.load('blockedSlots', API_ENDPOINTS.blockedSlots);
  }

  createBlockedSlot(body: Omit<BlockedSlot, 'id' | 'createdAt'>): Observable<BlockedSlot> {
    return this.http.post<BlockedSlot>(API_ENDPOINTS.blockedSlots, body).pipe(
      tap(() => this.invalidateCache('blockedSlots')),
    );
  }

  deleteBlockedSlot(id: string): Observable<void> {
    return this.http.delete<void>(API_ENDPOINTS.blockedSlot(id)).pipe(
      tap(() => this.invalidateCache('blockedSlots')),
    );
  }

  loadSpecialityNames(): Observable<string[]> {
    return this.loadSpecialities().pipe(map((items) => items.map((s) => s.name)));
  }

  loadSpecialityIcons(): Observable<Record<string, string>> {
    return this.loadSpecialities().pipe(
      map((items) => Object.fromEntries(items.map((s) => [s.name, s.icon]))),
    );
  }
}
