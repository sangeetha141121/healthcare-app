import { AppointmentStatus, type Appointment } from '../models/appointment.model';

export type AppointmentViewFilter = 'all' | 'today' | 'upcoming' | 'completed' | 'pending';

export function applyViewFilter(
  list: Appointment[],
  filter: AppointmentViewFilter,
  todayIso: string,
): Appointment[] {
  switch (filter) {
    case 'today':
      return list.filter((a) => a.scheduledDate === todayIso);
    case 'upcoming':
      return list.filter(
        (a) =>
          a.scheduledDate >= todayIso &&
          (a.status === AppointmentStatus.Confirmed || a.status === AppointmentStatus.Pending),
      );
    case 'completed':
      return list.filter((a) => a.status === AppointmentStatus.Completed);
    case 'pending':
      return list.filter((a) => a.status === AppointmentStatus.Pending);
    default:
      return list;
  }
}

export const VIEW_FILTER_LABELS: Record<AppointmentViewFilter, string> = {
  all: 'All appointments',
  today: "Today's appointments",
  upcoming: 'Upcoming visits',
  completed: 'Completed visits',
  pending: 'Pending confirmations',
};
