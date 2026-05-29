import { Gender } from './personal-info.model';
import { WeekDay } from './doctor-profile.model';

export const GENDER_OPTIONS: readonly { value: Gender; label: string }[] = [
  { value: Gender.Male, label: 'Male' },
  { value: Gender.Female, label: 'Female' },
  { value: Gender.Other, label: 'Other' },
];

export const WEEK_DAY_OPTIONS: readonly { value: WeekDay; label: string }[] = [
  { value: WeekDay.Mon, label: 'Mon' },
  { value: WeekDay.Tue, label: 'Tue' },
  { value: WeekDay.Wed, label: 'Wed' },
  { value: WeekDay.Thu, label: 'Thu' },
  { value: WeekDay.Fri, label: 'Fri' },
  { value: WeekDay.Sat, label: 'Sat' },
  { value: WeekDay.Sun, label: 'Sun' },
];

export const SPECIALITY_OPTIONS: readonly string[] = [
  'Cardiology',
  'Dermatology',
  'Pediatrics',
  'Orthopedics',
  'Neurology',
  'General Medicine',
];

export const BLOOD_GROUP_OPTIONS: readonly string[] = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];
