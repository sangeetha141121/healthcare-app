import { Injectable, inject } from '@angular/core';

import { ApiDataService } from '../../api/services/api-data.service';
import { ScheduleStorageService } from '../../schedule/services/schedule-storage.service';
import { ProfileStorageService } from '../../profile/services/profile-storage.service';
import type { DayAvailability } from '../../profile/models/doctor-profile.model';
import type { BookableDoctor, BookableSlot } from '../models/appointment.model';
import {
  expandTimeRangeToSlots,
  formatDisplayDate,
  formatIsoDate,
  getNextDateForWeekDay,
  weekDayLabel,
} from '../utils/appointment-date.util';

@Injectable({ providedIn: 'root' })
export class DoctorCatalogService {
  private readonly apiData = inject(ApiDataService);
  private readonly profileStorage = inject(ProfileStorageService);
  private readonly scheduleStorage = inject(ScheduleStorageService);

  getDoctorsBySpeciality(speciality: string): BookableDoctor[] {
    return this.apiData.getDoctors().filter((doctor) => doctor.specialities.includes(speciality));
  }

  getDoctorById(doctorId: string): BookableDoctor | undefined {
    return this.apiData.getDoctors().find((d) => d.id === doctorId);
  }

  getAvailabilityForDoctor(doctor: BookableDoctor): DayAvailability[] {
    if (doctor.userId === 'doctor-1') {
      return this.profileStorage.getDoctorProfile(doctor.userId).availability;
    }
    return [...this.apiData.getDoctorAvailability(doctor.userId)];
  }

  getBookableSlots(doctor: BookableDoctor): BookableSlot[] {
    const availability = this.getAvailabilityForDoctor(doctor);
    const slots: BookableSlot[] = [];

    for (const entry of availability) {
      const nextDate = getNextDateForWeekDay(entry.day);
      const iso = formatIsoDate(nextDate);
      const timeRanges = expandTimeRangeToSlots(entry.availableTime);

      for (const timeSlot of timeRanges) {
        slots.push({
          slotId: `${doctor.id}-${entry.day}-${timeSlot}`,
          doctorId: doctor.id,
          day: entry.day,
          dayLabel: weekDayLabel(entry.day),
          timeSlot,
          scheduledDate: iso,
          dateLabel: formatDisplayDate(iso),
        });
      }
    }

    return slots
      .filter(
        (slot) =>
          !this.scheduleStorage.isBlocked(doctor.userId, slot.scheduledDate, slot.timeSlot),
      )
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }
}
