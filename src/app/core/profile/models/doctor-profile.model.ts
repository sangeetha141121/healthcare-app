import type { PersonalInfo } from './personal-info.model';

export interface EducationalInfo {
  degree: string;
  college: string;
  year: number;
  certification: string;
  experience: string;
}

export interface ClinicInfo {
  clinicName: string;
  area: string;
  fees: number;
  contact: string;
}

export const WeekDay = {
  Mon: 'mon',
  Tue: 'tue',
  Wed: 'wed',
  Thu: 'thu',
  Fri: 'fri',
  Sat: 'sat',
  Sun: 'sun',
} as const;

export type WeekDay = (typeof WeekDay)[keyof typeof WeekDay];

export interface DayAvailability {
  day: WeekDay;
  availableTime: string;
}

export interface DoctorProfile {
  userId: string;
  personal: PersonalInfo;
  educational: EducationalInfo;
  clinic: ClinicInfo;
  specialities: string[];
  availability: DayAvailability[];
}
