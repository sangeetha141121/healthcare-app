import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ApiDataService } from '../../api/services/api-data.service';
import { AppointmentStatus, type Appointment } from '../models/appointment.model';

@Injectable({ providedIn: 'root' })
export class AppointmentStorageService {
  private readonly apiData = inject(ApiDataService);

  async getAll(): Promise<Appointment[]> {
    this.apiData.invalidateCache('appointments');
    return firstValueFrom(this.apiData.loadAppointments());
  }

  async getForPatient(patientId: string): Promise<Appointment[]> {
    return (await this.getAll()).filter((a) => a.patientId === patientId);
  }

  async getForDoctor(doctorUserId: string): Promise<Appointment[]> {
    return (await this.getAll()).filter((a) => a.doctorId === doctorUserId);
  }

  async updateStatus(id: string, status: Appointment['status']): Promise<void> {
    await firstValueFrom(this.apiData.updateAppointmentStatus(id, status));
  }

  async createAppointment(
    input: Omit<Appointment, 'id' | 'createdAt' | 'status'> & { status?: Appointment['status'] },
  ): Promise<Appointment> {
    return firstValueFrom(
      this.apiData.createAppointment({
        ...input,
        status: input.status ?? AppointmentStatus.Confirmed,
      }),
    );
  }
}
