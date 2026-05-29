import { Injectable } from '@angular/core';

import {
  createDefaultDoctorProfile,
  createDefaultPatientProfile,
} from '../data/default-profiles';
import type { DoctorProfile } from '../models/doctor-profile.model';
import type { PatientProfile } from '../models/patient-profile.model';

const DOCTOR_KEY_PREFIX = 'healthcare_doctor_profile_';
const PATIENT_KEY_PREFIX = 'healthcare_patient_profile_';

@Injectable({ providedIn: 'root' })
export class ProfileStorageService {
  getDoctorProfile(userId: string): DoctorProfile {
    const stored = this.readJson<DoctorProfile>(`${DOCTOR_KEY_PREFIX}${userId}`);
    return stored ?? createDefaultDoctorProfile(userId);
  }

  saveDoctorProfile(profile: DoctorProfile): void {
    localStorage.setItem(`${DOCTOR_KEY_PREFIX}${profile.userId}`, JSON.stringify(profile));
  }

  getPatientProfile(userId: string): PatientProfile {
    const stored = this.readJson<PatientProfile>(`${PATIENT_KEY_PREFIX}${userId}`);
    return stored ?? createDefaultPatientProfile(userId);
  }

  savePatientProfile(profile: PatientProfile): void {
    localStorage.setItem(`${PATIENT_KEY_PREFIX}${profile.userId}`, JSON.stringify(profile));
  }

  private readJson<T>(key: string): T | null {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      localStorage.removeItem(key);
      return null;
    }
  }
}
