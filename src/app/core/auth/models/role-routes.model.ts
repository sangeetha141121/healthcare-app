import { UserRole, type UserRole as UserRoleType } from './user-role.model';

/** Home routes per role for post-login redirection. */
export const ROLE_HOME_ROUTES: Readonly<Record<UserRoleType, string>> = {
  [UserRole.Admin]: '/admin/home',
  [UserRole.Doctor]: '/doctor/home',
  [UserRole.Patient]: '/patient/home',
};
