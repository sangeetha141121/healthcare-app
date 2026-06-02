/** Same-origin API via nginx proxy in Docker (see healthcare-app/nginx.conf). */
export const API_BASE_URL = '/api';

export const API_ENDPOINTS = {
  authLogin: `${API_BASE_URL}/auth/login`,
  users: `${API_BASE_URL}/users`,
  appointments: `${API_BASE_URL}/appointments`,
  doctors: `${API_BASE_URL}/doctors`,
  doctorsDirectory: `${API_BASE_URL}/doctors/directory`,
  doctorAvailability: `${API_BASE_URL}/doctors/availability`,
  doctorProfiles: `${API_BASE_URL}/profiles/doctors`,
  patientProfiles: `${API_BASE_URL}/profiles/patients`,
  doctorProfile: (userId: string) => `${API_BASE_URL}/profiles/doctors/${userId}`,
  patientProfile: (userId: string) => `${API_BASE_URL}/profiles/patients/${userId}`,
  specialities: `${API_BASE_URL}/specialities`,
  blockedSlots: `${API_BASE_URL}/schedule/blocked-slots`,
  blockedSlot: (id: string) => `${API_BASE_URL}/schedule/blocked-slots/${id}`,
} as const;
