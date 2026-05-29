export type AppointmentStatus = 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';

export interface DashboardAppointment {
  id: string;
  patientName: string;
  doctorName?: string;
  speciality: string;
  dateLabel: string;
  time: string;
  status: AppointmentStatus;
}

export interface DashboardPatient {
  id: string;
  name: string;
  contact: string;
  lastVisit: string;
}

export interface DashboardDoctor {
  id: string;
  name: string;
  speciality: string;
  area: string;
  fees: number;
  rating: number;
}

export const DOCTOR_DASHBOARD_STATS = [
  { label: "Today's Appointments", value: 8, hint: '2 new since morning', tone: 'primary' as const },
  { label: 'Pending Confirmations', value: 3, hint: 'Requires your review', tone: 'warning' as const },
  { label: 'Active Patients', value: 124, hint: '+6 this month', tone: 'neutral' as const },
];

export const PATIENT_DASHBOARD_STATS = [
  { label: 'Upcoming Visits', value: 2, hint: 'Next: Tomorrow 10:00 AM', tone: 'primary' as const },
  { label: 'Completed Visits', value: 14, hint: 'Last 12 months', tone: 'neutral' as const },
  { label: 'Specialities Available', value: 6, hint: 'Across the network', tone: 'accent' as const },
];

export const MOCK_DOCTOR_APPOINTMENTS: readonly DashboardAppointment[] = [
  {
    id: 'a1',
    patientName: 'John Patient',
    speciality: 'Cardiology',
    dateLabel: 'Today',
    time: '09:00 AM',
    status: 'Confirmed',
  },
  {
    id: 'a2',
    patientName: 'Sarah Lee',
    speciality: 'General Medicine',
    dateLabel: 'Today',
    time: '10:30 AM',
    status: 'Pending',
  },
  {
    id: 'a3',
    patientName: 'Michael Chen',
    speciality: 'Cardiology',
    dateLabel: 'Today',
    time: '02:00 PM',
    status: 'Confirmed',
  },
  {
    id: 'a4',
    patientName: 'Emma Wilson',
    speciality: 'General Medicine',
    dateLabel: 'Tomorrow',
    time: '11:00 AM',
    status: 'Confirmed',
  },
];

export const MOCK_DOCTOR_PATIENTS: readonly DashboardPatient[] = [
  { id: 'p1', name: 'John Patient', contact: '+1 555-0303', lastVisit: 'May 20, 2026' },
  { id: 'p2', name: 'Sarah Lee', contact: '+1 555-0412', lastVisit: 'May 18, 2026' },
  { id: 'p3', name: 'Michael Chen', contact: '+1 555-0921', lastVisit: 'May 15, 2026' },
  { id: 'p4', name: 'Emma Wilson', contact: '+1 555-1180', lastVisit: 'May 10, 2026' },
];

export const MOCK_PATIENT_APPOINTMENTS: readonly DashboardAppointment[] = [
  {
    id: 'pa1',
    doctorName: 'Dr. Smith',
    patientName: 'You',
    speciality: 'Cardiology',
    dateLabel: 'Tomorrow',
    time: '10:00 AM',
    status: 'Confirmed',
  },
  {
    id: 'pa2',
    doctorName: 'Dr. Patel',
    patientName: 'You',
    speciality: 'Dermatology',
    dateLabel: 'Jun 5, 2026',
    time: '03:30 PM',
    status: 'Pending',
  },
];

export const MOCK_DOCTORS_DIRECTORY: readonly DashboardDoctor[] = [
  {
    id: 'd1',
    name: 'Dr. Smith',
    speciality: 'Cardiology',
    area: 'Downtown Boston',
    fees: 150,
    rating: 4.9,
  },
  {
    id: 'd2',
    name: 'Dr. Patel',
    speciality: 'Dermatology',
    area: 'Back Bay',
    fees: 120,
    rating: 4.7,
  },
  {
    id: 'd3',
    name: 'Dr. Nguyen',
    speciality: 'Pediatrics',
    area: 'Cambridge',
    fees: 130,
    rating: 4.8,
  },
  {
    id: 'd4',
    name: 'Dr. Garcia',
    speciality: 'Orthopedics',
    area: 'South End',
    fees: 175,
    rating: 4.6,
  },
];

export const SPECIALITY_ICONS: Record<string, string> = {
  Cardiology: 'CR',
  Dermatology: 'DM',
  Pediatrics: 'PD',
  Orthopedics: 'OR',
  Neurology: 'NR',
  'General Medicine': 'GM',
};
