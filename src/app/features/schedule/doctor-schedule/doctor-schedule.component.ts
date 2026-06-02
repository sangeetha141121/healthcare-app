import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import type { Appointment } from '../../../core/appointment/models/appointment.model';
import { AppointmentStorageService } from '../../../core/appointment/services/appointment-storage.service';
import {
  expandTimeRangeToSlots,
  formatDisplayDate,
  formatIsoDate,
  formatShortWeekday,
  getNextSevenDays,
  weekDayFromDate,
  weekDayLabel,
} from '../../../core/appointment/utils/appointment-date.util';
import type { DayAvailability } from '../../../core/profile/models/doctor-profile.model';
import { ProfileStorageService } from '../../../core/profile/services/profile-storage.service';
import type { BlockedSlot } from '../../../core/schedule/models/blocked-slot.model';
import { ScheduleStorageService } from '../../../core/schedule/services/schedule-storage.service';
import { AuthService } from '../../../core/auth/services/auth.service';
import { AppointmentPageShellComponent } from '../../appointments/appointment-page-shell.component';

export interface CalendarEntry {
  type: 'availability' | 'appointment' | 'blocked';
  title: string;
  detail: string;
}

export interface CalendarDayView {
  date: string;
  weekday: string;
  displayDate: string;
  isToday: boolean;
  entries: CalendarEntry[];
}

@Component({
  selector: 'app-doctor-schedule',
  imports: [ReactiveFormsModule, RouterLink, AppointmentPageShellComponent],
  templateUrl: './doctor-schedule.component.html',
  styleUrls: [
    '../../appointments/appointment.shared.css',
    '../../home/home-dashboard.shared.css',
    './doctor-schedule.component.css',
  ],
})
export class DoctorScheduleComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly profileStorage = inject(ProfileStorageService);
  private readonly appointmentStorage = inject(AppointmentStorageService);
  private readonly scheduleStorage = inject(ScheduleStorageService);
  private readonly router = inject(Router);

  protected readonly saveMessage = signal<string | null>(null);
  protected readonly refreshTick = signal(0);

  protected readonly blockForm = this.fb.group({
    date: [formatIsoDate(new Date()), Validators.required],
    blockType: this.fb.control<'day' | 'slot'>('slot', Validators.required),
    timeSlot: this.fb.control(''),
    reason: this.fb.control('', [Validators.required, Validators.minLength(2)]),
  });

  protected readonly recurringAvailability = signal<readonly DayAvailability[]>([]);
  protected readonly doctorAppointments = signal<readonly Appointment[]>([]);
  protected readonly blockedSlotsList = signal<readonly BlockedSlot[]>([]);

  protected readonly blockedSlots = computed(() => {
    this.refreshTick();
    return this.blockedSlotsList();
  });

  protected readonly calendarDays = computed(() => {
    this.refreshTick();
    const session = this.auth.session();
    if (!session) {
      return [];
    }

    const availability = this.recurringAvailability();
    const appointments = this.doctorAppointments();
    const blocked = this.blockedSlotsList();
    const todayIso = formatIsoDate(new Date());

    return getNextSevenDays().map((date): CalendarDayView => {
      const iso = formatIsoDate(date);
      const weekday = weekDayFromDate(date);
      const entries: CalendarEntry[] = [];

      for (const slot of availability.filter((a) => a.day === weekday)) {
        for (const time of expandTimeRangeToSlots(slot.availableTime)) {
          const isBlocked = this.isSlotBlocked(iso, time, blocked);
          entries.push({
            type: isBlocked ? 'blocked' : 'availability',
            title: isBlocked ? 'Blocked slot' : 'Open slot',
            detail: time,
          });
        }
      }

      for (const apt of appointments.filter((a) => a.scheduledDate === iso)) {
        entries.push({
          type: 'appointment',
          title: apt.patientName,
          detail: `${apt.timeSlot} · ${apt.speciality}`,
        });
      }

      for (const blk of blocked.filter((b) => b.date === iso)) {
        if (blk.timeSlot === null) {
          entries.push({
            type: 'blocked',
            title: 'Full day blocked',
            detail: blk.reason,
          });
        } else if (!entries.some((e) => e.type === 'blocked' && e.detail === blk.timeSlot)) {
          entries.push({
            type: 'blocked',
            title: 'Blocked',
            detail: `${blk.timeSlot} — ${blk.reason}`,
          });
        }
      }

      return {
        date: iso,
        weekday: formatShortWeekday(date),
        displayDate: formatDisplayDate(iso),
        isToday: iso === todayIso,
        entries,
      };
    });
  });

  protected readonly slotOptions = computed(() => {
    const availability = this.recurringAvailability();
    const options = new Set<string>();
    for (const entry of availability) {
      for (const slot of expandTimeRangeToSlots(entry.availableTime)) {
        options.add(slot);
      }
    }
    return [...options].sort();
  });

  ngOnInit(): void {
    void this.loadSchedule();
  }

  protected addBlock(): void {
    this.saveMessage.set(null);
    const session = this.auth.session();
    if (!session || this.blockForm.invalid) {
      this.blockForm.markAllAsTouched();
      return;
    }

    const raw = this.blockForm.getRawValue();
    const timeSlot = raw.blockType === 'day' ? null : raw.timeSlot.trim() || null;

    if (raw.blockType === 'slot' && !timeSlot) {
      this.saveMessage.set('Select a time slot to block, or choose entire day.');
      return;
    }

    void this.scheduleStorage
      .addBlockedSlot({
        doctorUserId: session.userId,
        date: raw.date,
        timeSlot,
        reason: raw.reason.trim(),
      })
      .then(() => this.reloadBlockedSlots())
      .then(() => {
        this.saveMessage.set('Block added. Patients will no longer see this slot when booking.');
        this.blockForm.patchValue({ reason: '', timeSlot: '' });
      });
  }

  protected removeBlock(slot: BlockedSlot): void {
    const session = this.auth.session();
    if (!session) {
      return;
    }
    void this.scheduleStorage
      .removeBlockedSlot(session.userId, slot.id)
      .then(() => this.reloadBlockedSlots())
      .then(() => {
        this.saveMessage.set('Block removed. Slot is available for booking again.');
      });
  }

  protected blockLabel(slot: BlockedSlot): string {
    if (slot.timeSlot === null) {
      return `Full day — ${formatDisplayDate(slot.date)}`;
    }
    return `${formatDisplayDate(slot.date)} · ${slot.timeSlot}`;
  }

  protected recurringLabel(entry: DayAvailability): string {
    return `${weekDayLabel(entry.day)} · ${entry.availableTime}`;
  }

  protected entryClass(type: CalendarEntry['type']): string {
    return `calendar-entry calendar-entry--${type}`;
  }

  protected showSlotField(): boolean {
    return this.blockForm.controls.blockType.value === 'slot';
  }

  private async loadSchedule(): Promise<void> {
    const session = this.auth.session();
    if (!session) {
      void this.router.navigateByUrl('/login');
      return;
    }

    const [profile, appointments, blocked] = await Promise.all([
      this.profileStorage.getDoctorProfile(session.userId),
      this.appointmentStorage.getForDoctor(session.userId),
      this.scheduleStorage.getBlockedSlots(session.userId),
    ]);

    this.recurringAvailability.set(profile.availability);
    this.doctorAppointments.set(appointments);
    this.blockedSlotsList.set(blocked);
  }

  private async reloadBlockedSlots(): Promise<void> {
    const session = this.auth.session();
    if (!session) {
      return;
    }
    this.blockedSlotsList.set(await this.scheduleStorage.getBlockedSlots(session.userId));
    this.refreshTick.update((n) => n + 1);
  }

  private isSlotBlocked(date: string, timeSlot: string, blocked: readonly BlockedSlot[]): boolean {
    const blocks = blocked.filter((b) => b.date === date);
    if (blocks.some((b) => b.timeSlot === null)) {
      return true;
    }
    return blocks.some((b) => b.timeSlot === timeSlot);
  }
}
