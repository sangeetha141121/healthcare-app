export const Gender = {
  Male: 'male',
  Female: 'female',
  Other: 'other',
} as const;

export type Gender = (typeof Gender)[keyof typeof Gender];

export interface PersonalInfo {
  name: string;
  age: number;
  gender: Gender;
  contact: string;
  address: string;
}
