import type { WeekDay } from '../../profile/models/doctor-profile.model';

const WEEK_DAY_TO_JS: Record<WeekDay, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

const WEEK_DAY_LABELS: Record<WeekDay, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

export function weekDayLabel(day: WeekDay): string {
  return WEEK_DAY_LABELS[day];
}

const JS_TO_WEEK_DAY: Record<number, WeekDay> = {
  0: 'sun',
  1: 'mon',
  2: 'tue',
  3: 'wed',
  4: 'thu',
  5: 'fri',
  6: 'sat',
};

export function weekDayFromDate(date: Date): WeekDay {
  return JS_TO_WEEK_DAY[date.getDay()];
}

export function getNextSevenDays(fromDate = new Date()): Date[] {
  const start = new Date(fromDate);
  start.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

export function formatShortWeekday(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function getNextDateForWeekDay(day: WeekDay, fromDate = new Date()): Date {
  const target = WEEK_DAY_TO_JS[day];
  const result = new Date(fromDate);
  result.setHours(0, 0, 0, 0);

  let delta = target - result.getDay();
  if (delta <= 0) {
    delta += 7;
  }
  result.setDate(result.getDate() + delta);
  return result;
}

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Split "09:00 - 13:00" into bookable 1-hour slots. */
export function expandTimeRangeToSlots(range: string): string[] {
  const match = range.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
  if (!match) {
    return [range];
  }

  const start = parseTime(match[1]);
  const end = parseTime(match[2]);
  const slots: string[] = [];

  for (let cursor = start; cursor + 60 <= end; cursor += 60) {
    const next = cursor + 60;
    slots.push(`${formatTime(cursor)} - ${formatTime(next)}`);
  }

  return slots.length > 0 ? slots : [range];
}

function parseTime(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
}
