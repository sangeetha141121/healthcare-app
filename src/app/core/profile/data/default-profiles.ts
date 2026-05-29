import type { DoctorProfile } from '../models/doctor-profile.model';
import { WeekDay } from '../models/doctor-profile.model';
import { Gender } from '../models/personal-info.model';
import type { PatientProfile } from '../models/patient-profile.model';

export function createDefaultDoctorProfile(userId: string): DoctorProfile {
  return {
    userId,
    personal: {
      name: 'Dr. Smith',
      age: 42,
      gender: Gender.Male,
      contact: '+1 555-0101',
      address: '123 Medical Center Dr, Boston, MA',
    },
    educational: {
      degree: 'MD',
      college: 'Harvard Medical School',
      year: 2008,
      certification: 'Board Certified Internal Medicine',
      experience: '15 years',
    },
    clinic: {
      clinicName: 'Smith Family Clinic',
      area: 'Downtown Boston',
      fees: 150,
      contact: '+1 555-0202',
    },
    specialities: ['Cardiology', 'General Medicine'],
    availability: [
      { day: WeekDay.Mon, availableTime: '09:00 - 13:00' },
      { day: WeekDay.Wed, availableTime: '14:00 - 18:00' },
      { day: WeekDay.Fri, availableTime: '10:00 - 16:00' },
    ],
  };
}

export function createDefaultPatientProfile(userId: string): PatientProfile {
  return {
    userId,
    personal: {
      name: 'John Patient',
      age: 35,
      gender: Gender.Male,
      contact: '+1 555-0303',
      address: '456 Oak Street, Boston, MA',
    },
    medical: {
      allergy: 'Penicillin',
      disease: 'None',
      medication: 'Vitamin D',
      bloodGroup: 'O+',
      history: 'No major surgeries. Annual checkups.',
    },
  };
}
