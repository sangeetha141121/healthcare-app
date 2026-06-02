/** API base URL — points to public/api locally; swap for Spring Boot base when backend is ready. */
export const API_BASE_URL = '/api';

export const API_ENDPOINTS = {
  users: `${API_BASE_URL}/users.json`,
  appointments: `${API_BASE_URL}/appointments.json`,
  doctors: `${API_BASE_URL}/doctors.json`,
  doctorsDirectory: `${API_BASE_URL}/doctors-directory.json`,
  doctorAvailability: `${API_BASE_URL}/doctor-availability.json`,
  doctorProfiles: `${API_BASE_URL}/doctor-profiles.json`,
  patientProfiles: `${API_BASE_URL}/patient-profiles.json`,
  specialities: `${API_BASE_URL}/specialities.json`,
  blockedSlots: `${API_BASE_URL}/blocked-slots.json`,
} as const;
