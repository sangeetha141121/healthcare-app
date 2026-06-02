import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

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

  private doctorsPromise: Promise<BookableDoctor[]> | null = null;

  async getDoctorsBySpeciality(speciality: string): Promise<BookableDoctor[]> {
    const doctors = await this.loadDoctors();
    return doctors.filter((doctor) => doctor.specialities.includes(speciality));
  }

  async getDoctorById(doctorId: string): Promise<BookableDoctor | undefined> {
    const doctors = await this.loadDoctors();
    return doctors.find((d) => d.id === doctorId);
  }

  async getAvailabilityForDoctor(doctor: BookableDoctor): Promise<DayAvailability[]> {
    if (doctor.userId === 'doctor-1') {
      return (await this.profileStorage.getDoctorProfile(doctor.userId)).availability;
    }
    const availability = await firstValueFrom(this.apiData.loadDoctorAvailability());
    return [...(availability[doctor.userId] ?? [])];
  }

  async getBookableSlots(doctor: BookableDoctor): Promise<BookableSlot[]> {
    const availability = await this.getAvailabilityForDoctor(doctor);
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

    const available: BookableSlot[] = [];
    for (const slot of slots) {
      const blocked = await this.scheduleStorage.isBlocked(
        doctor.userId,
        slot.scheduledDate,
        slot.timeSlot,
      );
      if (!blocked) {
        available.push(slot);
      }
    }

    return available.sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }

  private loadDoctors(): Promise<BookableDoctor[]> {
    if (!this.doctorsPromise) {
      this.doctorsPromise = firstValueFrom(this.apiData.loadDoctors());
    }
    return this.doctorsPromise;
  }
}
