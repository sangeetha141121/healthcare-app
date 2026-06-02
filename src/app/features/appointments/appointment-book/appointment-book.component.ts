import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { ApiDataService } from '../../../core/api/services/api-data.service';
import { AuthService } from '../../../core/auth/services/auth.service';
import { AppointmentStorageService } from '../../../core/appointment/services/appointment-storage.service';
import { DoctorCatalogService } from '../../../core/appointment/services/doctor-catalog.service';
import type { BookableDoctor, BookableSlot } from '../../../core/appointment/models/appointment.model';
import { AppointmentPageShellComponent } from '../appointment-page-shell.component';

@Component({
  selector: 'app-appointment-book',
  imports: [AppointmentPageShellComponent],
  templateUrl: './appointment-book.component.html',
  styleUrls: ['../appointment.shared.css', './appointment-book.component.css'],
})
export class AppointmentBookComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly catalog = inject(DoctorCatalogService);
  private readonly appointmentStorage = inject(AppointmentStorageService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly apiData = inject(ApiDataService);

  protected readonly specialities = this.apiData.getSpecialityNames();
  protected readonly specialityIcons = this.apiData.getSpecialityIcons();

  protected readonly step = signal(1);
  protected readonly selectedSpeciality = signal<string | null>(null);
  protected readonly selectedDoctor = signal<BookableDoctor | null>(null);
  protected readonly selectedSlot = signal<BookableSlot | null>(null);
  protected readonly notification = signal<string | null>(null);

  protected readonly doctors = computed(() => {
    const speciality = this.selectedSpeciality();
    return speciality ? this.catalog.getDoctorsBySpeciality(speciality) : [];
  });

  protected readonly slots = computed(() => {
    const doctor = this.selectedDoctor();
    return doctor ? this.catalog.getBookableSlots(doctor) : [];
  });

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const speciality = params.get('speciality');
    const doctorId = params.get('doctor');

    if (speciality) {
      this.selectSpeciality(speciality);
    }

    if (doctorId) {
      const doctor = this.catalog.getDoctorById(doctorId);
      if (doctor) {
        this.selectDoctor(doctor);
        this.step.set(2);
      }
    }
  }

  protected selectSpeciality(name: string): void {
    this.selectedSpeciality.set(name);
    this.selectedDoctor.set(null);
    this.selectedSlot.set(null);
  }

  protected selectDoctor(doctor: BookableDoctor): void {
    this.selectedDoctor.set(doctor);
    this.selectedSlot.set(null);
  }

  protected selectSlot(slot: BookableSlot): void {
    this.selectedSlot.set(slot);
  }

  protected nextStep(): void {
    if (this.step() === 1 && this.selectedDoctor()) {
      this.step.set(2);
      return;
    }
    if (this.step() === 2 && this.selectedSlot()) {
      this.step.set(3);
    }
  }

  protected prevStep(): void {
    const current = this.step();
    if (current > 1) {
      this.step.set(current - 1);
    }
  }

  protected canProceed(): boolean {
    if (this.step() === 1) {
      return !!this.selectedDoctor();
    }
    if (this.step() === 2) {
      return !!this.selectedSlot();
    }
    return false;
  }

  protected confirmBooking(): void {
    const session = this.auth.session();
    const doctor = this.selectedDoctor();
    const slot = this.selectedSlot();
    const speciality = this.selectedSpeciality();

    if (!session || !doctor || !slot || !speciality) {
      return;
    }

    const patientName =
      session.username === 'john.patient' ? 'John Patient' : session.username;

    this.appointmentStorage.createAppointment({
      patientId: session.userId,
      patientName,
      doctorId: doctor.userId,
      doctorName: doctor.name,
      speciality,
      scheduledDate: slot.scheduledDate,
      scheduledDay: slot.day,
      timeSlot: slot.timeSlot,
      fees: doctor.fees,
    });

    this.notification.set(
      `Appointment confirmed with ${doctor.name} on ${slot.dateLabel} at ${slot.timeSlot}. A confirmation has been recorded.`,
    );

    setTimeout(() => {
      void this.router.navigate(['/patient/appointments'], { queryParams: { booked: '1' } });
    }, 2200);
  }

  protected specialityIcon(name: string): string {
    return this.specialityIcons[name] ?? 'SP';
  }

  protected stepClass(stepNumber: number): string {
    const current = this.step();
    if (current === stepNumber) {
      return 'booking-step booking-step--active';
    }
    if (current > stepNumber) {
      return 'booking-step booking-step--done';
    }
    return 'booking-step';
  }
}
