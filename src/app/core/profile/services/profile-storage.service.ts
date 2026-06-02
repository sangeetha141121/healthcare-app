import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ApiDataService } from '../../api/services/api-data.service';
import type { DoctorProfile } from '../models/doctor-profile.model';
import type { PatientProfile } from '../models/patient-profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileStorageService {
  private readonly apiData = inject(ApiDataService);

  async getDoctorProfile(userId: string): Promise<DoctorProfile> {
    return firstValueFrom(this.apiData.loadDoctorProfile(userId));
  }

  async saveDoctorProfile(profile: DoctorProfile): Promise<void> {
    await firstValueFrom(this.apiData.saveDoctorProfile(profile.userId, profile));
  }

  async getPatientProfile(userId: string): Promise<PatientProfile> {
    return firstValueFrom(this.apiData.loadPatientProfile(userId));
  }

  async savePatientProfile(profile: PatientProfile): Promise<void> {
    await firstValueFrom(this.apiData.savePatientProfile(profile.userId, profile));
  }
}
