import type { UserRole } from './user-role.model';

/** Payload submitted from the login form. */
export interface LoginCredentials {
  username: string;
  password: string;
  role: UserRole;
}
