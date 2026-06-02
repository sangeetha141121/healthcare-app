import { Injectable, inject } from '@angular/core';

import { ApiDataService } from '../../api/services/api-data.service';
import type { DoctorProfile } from '../models/doctor-profile.model';
import { Gender } from '../models/personal-info.model';
import type { PatientProfile } from '../models/patient-profile.model';

const DOCTOR_KEY_PREFIX = 'healthcare_doctor_profile_';
const PATIENT_KEY_PREFIX = 'healthcare_patient_profile_';

@Injectable({ providedIn: 'root' })
export class ProfileStorageService {
  private readonly apiData = inject(ApiDataService);

  getDoctorProfile(userId: string): DoctorProfile {
    const stored = this.readJson<DoctorProfile>(`${DOCTOR_KEY_PREFIX}${userId}`);
    if (stored) {
      return stored;
    }
    return this.apiData.getDoctorProfile(userId) ?? this.emptyDoctorProfile(userId);
  }

  saveDoctorProfile(profile: DoctorProfile): void {
    localStorage.setItem(`${DOCTOR_KEY_PREFIX}${profile.userId}`, JSON.stringify(profile));
  }

  getPatientProfile(userId: string): PatientProfile {
    const stored = this.readJson<PatientProfile>(`${PATIENT_KEY_PREFIX}${userId}`);
    if (stored) {
      return stored;
    }
    return this.apiData.getPatientProfile(userId) ?? this.emptyPatientProfile(userId);
  }

  savePatientProfile(profile: PatientProfile): void {
    localStorage.setItem(`${PATIENT_KEY_PREFIX}${profile.userId}`, JSON.stringify(profile));
  }

  private emptyDoctorProfile(userId: string): DoctorProfile {
    return {
      userId,
      personal: { name: '', age: 0, gender: Gender.Male, contact: '', address: '' },
      educational: {
        degree: '',
        college: '',
        year: new Date().getFullYear(),
        certification: '',
        experience: '',
      },
      clinic: { clinicName: '', area: '', fees: 0, contact: '' },
      specialities: [],
      availability: [],
    };
  }

  private emptyPatientProfile(userId: string): PatientProfile {
    return {
      userId,
      personal: { name: '', age: 0, gender: Gender.Male, contact: '', address: '' },
      medical: { allergy: '', disease: '', medication: '', bloodGroup: '', history: '' },
    };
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
