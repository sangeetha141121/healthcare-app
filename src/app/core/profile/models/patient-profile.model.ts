import type { PersonalInfo } from './personal-info.model';

export interface MedicalInfo {
  allergy: string;
  disease: string;
  medication: string;
  bloodGroup: string;
  history: string;
}

export interface PatientProfile {
  userId: string;
  personal: PersonalInfo;
  medical: MedicalInfo;
}
