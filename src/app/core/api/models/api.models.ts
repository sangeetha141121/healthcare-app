import type { LoginCredentials } from '../../auth/models/login-credentials.model';

export interface ApiUser extends LoginCredentials {
  userId: string;
  displayName: string;
}

export interface ApiSpeciality {
  name: string;
  icon: string;
}

export interface DoctorsDirectoryEntry {
  id: string;
  name: string;
  speciality: string;
  area: string;
  fees: number;
  rating: number;
}
