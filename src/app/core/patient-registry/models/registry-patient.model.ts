import type { PatientProfile } from '../../profile/models/patient-profile.model';
import type { Appointment } from '../../appointment/models/appointment.model';

/** Patient record in a doctor's registry (from appointments + profile). */
export interface RegistryPatient {
  patientId: string;
  name: string;
  contact: string;
  age: number;
  gender: string;
  address: string;
  bloodGroup: string;
  allergy: string;
  disease: string;
  medication: string;
  history: string;
  totalVisits: number;
  lastVisitDate: string;
  lastVisitLabel: string;
  lastSpeciality: string;
  appointments: readonly Appointment[];
  profile: PatientProfile;
}
