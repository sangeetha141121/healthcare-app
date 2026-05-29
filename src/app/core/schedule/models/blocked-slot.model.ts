/** Doctor-blocked calendar entry (whole day or a specific time slot). */
export interface BlockedSlot {
  id: string;
  doctorUserId: string;
  date: string;
  /** When null, the entire day is blocked. */
  timeSlot: string | null;
  reason: string;
  createdAt: string;
}
