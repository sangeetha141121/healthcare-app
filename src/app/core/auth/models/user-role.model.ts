/** Role values for role-based login and navigation. */
export const UserRole = {
  Admin: 'admin',
  Doctor: 'doctor',
  Patient: 'patient',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const USER_ROLES: readonly UserRole[] = [
  UserRole.Admin,
  UserRole.Doctor,
  UserRole.Patient,
];
