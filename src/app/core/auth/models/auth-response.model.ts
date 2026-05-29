import type { AuthSession } from './auth-session.model';

/** Result of an authentication attempt (service/API layer). */
export interface AuthResponse {
  success: boolean;
  session?: AuthSession;
  /** Role-based home route after successful login. */
  redirectPath?: string;
  message?: string;
}
