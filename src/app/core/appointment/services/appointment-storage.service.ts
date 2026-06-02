import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ApiDataService } from '../../api/services/api-data.service';
import { AppointmentStatus, type Appointment } from '../models/appointment.model';

const STORAGE_KEY = 'healthcare_appointments';

@Injectable({ providedIn: 'root' })
export class AppointmentStorageService {
  private readonly apiData = inject(ApiDataService);
  private seeded = false;
  private seedPromise: Promise<void> | null = null;

  async getAll(): Promise<Appointment[]> {
    await this.ensureSeeded();
    return this.readAll();
  }

  async getForPatient(patientId: string): Promise<Appointment[]> {
    return (await this.getAll()).filter((a) => a.patientId === patientId);
  }

  async getForDoctor(doctorUserId: string): Promise<Appointment[]> {
    return (await this.getAll()).filter((a) => a.doctorId === doctorUserId);
  }

  async add(appointment: Appointment): Promise<void> {
    await this.ensureSeeded();
    const all = this.readAll();
    all.push(appointment);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  }

  async updateStatus(id: string, status: Appointment['status']): Promise<void> {
    await this.ensureSeeded();
    const all = this.readAll();
    const index = all.findIndex((a) => a.id === id);
    if (index === -1) {
      return;
    }
    all[index] = { ...all[index], status };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  }

  private async ensureSeeded(): Promise<void> {
    if (this.seeded) {
      return;
    }
    if (!this.seedPromise) {
      this.seedPromise = (async () => {
        if (!localStorage.getItem(STORAGE_KEY)) {
          const appointments = await firstValueFrom(this.apiData.loadAppointments());
          localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
        }
        this.seeded = true;
      })();
    }
    await this.seedPromise;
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

  async createAppointment(
    input: Omit<Appointment, 'id' | 'createdAt' | 'status'> & { status?: Appointment['status'] },
  ): Promise<Appointment> {
    const appointment: Appointment = {
      ...input,
      id: this.generateId(),
      status: input.status ?? AppointmentStatus.Confirmed,
      createdAt: new Date().toISOString(),
    };
    await this.add(appointment);
    return appointment;
  }
}
