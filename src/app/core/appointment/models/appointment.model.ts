import type { WeekDay } from '../../profile/models/doctor-profile.model';

export const AppointmentStatus = {
  Confirmed: 'Confirmed',
  Pending: 'Pending',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
} as const;

export type AppointmentStatus = (typeof AppointmentStatus)[keyof typeof AppointmentStatus];

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  speciality: string;
  scheduledDate: string;
  scheduledDay: WeekDay;
  timeSlot: string;
  status: AppointmentStatus;
  fees: number;
  createdAt: string;
}

export interface BookableSlot {
  slotId: string;
  doctorId: string;
  day: WeekDay;
  dayLabel: string;
  timeSlot: string;
  scheduledDate: string;
  dateLabel: string;
}

export interface BookableDoctor {
  id: string;
  userId: string;
  name: string;
  specialities: readonly string[];
  area: string;
  fees: number;
  rating: number;
}
