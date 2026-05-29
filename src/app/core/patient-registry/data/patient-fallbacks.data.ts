import { Gender } from '../../profile/models/personal-info.model';
import type { PatientProfile } from '../../profile/models/patient-profile.model';

/** Demo patient profiles when no saved profile exists in storage. */
export const PATIENT_PROFILE_FALLBACKS: Record<string, PatientProfile> = {
  'patient-2': {
    userId: 'patient-2',
    personal: {
      name: 'Sarah Lee',
      age: 28,
      gender: Gender.Female,
      contact: '+1 555-0412',
      address: '78 Beacon Hill, Boston, MA',
    },
    medical: {
      allergy: 'None',
      disease: 'Asthma',
      medication: 'Inhaler as needed',
      bloodGroup: 'A+',
      history: 'Mild asthma since childhood.',
    },
  },
  'patient-3': {
    userId: 'patient-3',
    personal: {
      name: 'Michael Chen',
      age: 45,
      gender: Gender.Male,
      contact: '+1 555-0921',
      address: '210 Harbor View, Boston, MA',
    },
    medical: {
      allergy: 'Shellfish',
      disease: 'Hypertension',
      medication: 'Lisinopril',
      bloodGroup: 'B+',
      history: 'Hypertension managed since 2018.',
    },
  },
  'patient-4': {
    userId: 'patient-4',
    personal: {
      name: 'Emma Wilson',
      age: 32,
      gender: Gender.Female,
      contact: '+1 555-1180',
      address: '15 Park Lane, Cambridge, MA',
    },
    medical: {
      allergy: 'Latex',
      disease: 'None',
      medication: 'None',
      bloodGroup: 'AB+',
      history: 'Regular wellness visits.',
    },
  },
};
