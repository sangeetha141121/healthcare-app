import { WeekDay } from '../../profile/models/doctor-profile.model';
import type { BookableDoctor } from '../models/appointment.model';

/** Static catalog; Dr. Smith availability is merged from profile at runtime. */
export const BOOKABLE_DOCTORS: readonly BookableDoctor[] = [
  {
    id: 'd1',
    userId: 'doctor-1',
    name: 'Dr. Smith',
    specialities: ['Cardiology', 'General Medicine'],
    area: 'Downtown Boston',
    fees: 150,
    rating: 4.9,
  },
  {
    id: 'd2',
    userId: 'doctor-2',
    name: 'Dr. Patel',
    specialities: ['Dermatology'],
    area: 'Back Bay',
    fees: 120,
    rating: 4.7,
  },
  {
    id: 'd3',
    userId: 'doctor-3',
    name: 'Dr. Nguyen',
    specialities: ['Pediatrics'],
    area: 'Cambridge',
    fees: 130,
    rating: 4.8,
  },
  {
    id: 'd4',
    userId: 'doctor-4',
    name: 'Dr. Garcia',
    specialities: ['Orthopedics'],
    area: 'South End',
    fees: 175,
    rating: 4.6,
  },
];

export const STATIC_DOCTOR_AVAILABILITY: Record<
  string,
  readonly { day: WeekDay; availableTime: string }[]
> = {
  'doctor-2': [
    { day: WeekDay.Tue, availableTime: '10:00 - 16:00' },
    { day: WeekDay.Thu, availableTime: '14:00 - 18:00' },
  ],
  'doctor-3': [
    { day: WeekDay.Mon, availableTime: '09:00 - 12:00' },
    { day: WeekDay.Wed, availableTime: '13:00 - 17:00' },
    { day: WeekDay.Sat, availableTime: '10:00 - 14:00' },
  ],
  'doctor-4': [
    { day: WeekDay.Fri, availableTime: '08:00 - 14:00' },
    { day: WeekDay.Sat, availableTime: '09:00 - 13:00' },
  ],
};
