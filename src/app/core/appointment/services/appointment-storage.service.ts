import { Injectable, inject } from '@angular/core';

import { ApiDataService } from '../../api/services/api-data.service';
import { AppointmentStatus, type Appointment } from '../models/appointment.model';

const STORAGE_KEY = 'healthcare_appointments';

@Injectable({ providedIn: 'root' })
export class AppointmentStorageService {
  private readonly apiData = inject(ApiDataService);
  private seeded = false;

  getAll(): Appointment[] {
    this.ensureSeeded();
    return this.readAll();
  }

  getForPatient(patientId: string): Appointment[] {
    return this.getAll().filter((a) => a.patientId === patientId);
  }

  getForDoctor(doctorUserId: string): Appointment[] {
    return this.getAll().filter((a) => a.doctorId === doctorUserId);
  }

  add(appointment: Appointment): void {
    this.ensureSeeded();
    const all = this.readAll();
    all.push(appointment);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  }

  updateStatus(id: string, status: Appointment['status']): void {
    const all = this.readAll();
    const index = all.findIndex((a) => a.id === id);
    if (index === -1) {
      return;
    }
    all[index] = { ...all[index], status };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  }

  private ensureSeeded(): void {
    if (this.seeded) {
      return;
    }
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.apiData.getAppointments()]));
    }
    this.seeded = true;
  }

  private readAll(): Appointment[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw) as Appointment[];
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
  }

  generateId(): string {
    return `apt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  createAppointment(
    input: Omit<Appointment, 'id' | 'createdAt' | 'status'> & { status?: Appointment['status'] },
  ): Appointment {
    const appointment: Appointment = {
      ...input,
      id: this.generateId(),
      status: input.status ?? AppointmentStatus.Confirmed,
      createdAt: new Date().toISOString(),
    };
    this.add(appointment);
    return appointment;
  }
}
