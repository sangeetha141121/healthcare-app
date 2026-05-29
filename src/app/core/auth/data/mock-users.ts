import type { LoginCredentials } from '../models/login-credentials.model';
import { UserRole } from '../models/user-role.model';

export interface MockUser extends LoginCredentials {
  userId: string;
  displayName: string;
}

/** Demo accounts for local authentication (replace with API later). */
export const MOCK_USERS: readonly MockUser[] = [
  {
    userId: 'admin-1',
    username: 'admin',
    password: 'admin123',
    role: UserRole.Admin,
    displayName: 'System Admin',
  },
  {
    userId: 'doctor-1',
    username: 'dr.smith',
    password: 'doctor123',
    role: UserRole.Doctor,
    displayName: 'Dr. Smith',
  },
  {
    userId: 'patient-1',
    username: 'john.patient',
    password: 'patient123',
    role: UserRole.Patient,
    displayName: 'John Patient',
  },
];
