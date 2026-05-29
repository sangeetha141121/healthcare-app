import type { UserRole } from './user-role.model';

/** Authenticated user context stored after a successful login. */
export interface AuthSession {
  userId: string;
  username: string;
  role: UserRole;
  /** Optional token when integrating with a backend API. */
  token?: string;
}
