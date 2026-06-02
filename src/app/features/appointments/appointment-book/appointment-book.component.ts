import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';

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

  protected readonly specialities = signal<readonly string[]>([]);
  protected readonly specialityIcons = signal<Record<string, string>>({});
  protected readonly doctorsForSpeciality = signal<readonly BookableDoctor[]>([]);
  protected readonly slots = signal<readonly BookableSlot[]>([]);

  protected readonly step = signal(1);
  protected readonly selectedSpeciality = signal<string | null>(null);
  protected readonly selectedDoctor = signal<BookableDoctor | null>(null);
  protected readonly selectedSlot = signal<BookableSlot | null>(null);
  protected readonly notification = signal<string | null>(null);

  ngOnInit(): void {
    void this.loadSpecialities();
  }

  protected selectSpeciality(name: string): void {
    this.selectedSpeciality.set(name);
    this.selectedDoctor.set(null);
    this.selectedSlot.set(null);
    this.slots.set([]);
    void this.loadDoctors(name);
  }

  protected selectDoctor(doctor: BookableDoctor): void {
    this.selectedDoctor.set(doctor);
    this.selectedSlot.set(null);
    void this.loadSlots(doctor);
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

    void this.appointmentStorage
      .createAppointment({
        patientId: session.userId,
        patientName,
        doctorId: doctor.userId,
        doctorName: doctor.name,
        speciality,
        scheduledDate: slot.scheduledDate,
        scheduledDay: slot.day,
        timeSlot: slot.timeSlot,
        fees: doctor.fees,
      })
      .then(() => {
        this.notification.set(
          `Appointment confirmed with ${doctor.name} on ${slot.dateLabel} at ${slot.timeSlot}. A confirmation has been recorded.`,
        );

        setTimeout(() => {
          void this.router.navigate(['/patient/appointments'], { queryParams: { booked: '1' } });
        }, 2200);
      });
  }

  protected specialityIcon(name: string): string {
    return this.specialityIcons()[name] ?? 'SP';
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

  private async loadSpecialities(): Promise<void> {
    const [names, icons] = await Promise.all([
      firstValueFrom(this.apiData.loadSpecialityNames()),
      firstValueFrom(this.apiData.loadSpecialityIcons()),
    ]);
    this.specialities.set(names);
    this.specialityIcons.set(icons);

    const params = this.route.snapshot.queryParamMap;
    const speciality = params.get('speciality');
    const doctorId = params.get('doctor');

    if (speciality) {
      this.selectSpeciality(speciality);
    }

    if (doctorId) {
      const doctor = await this.catalog.getDoctorById(doctorId);
      if (doctor) {
        this.selectDoctor(doctor);
        this.step.set(2);
      }
    }
  }

  private async loadDoctors(speciality: string): Promise<void> {
    this.doctorsForSpeciality.set(await this.catalog.getDoctorsBySpeciality(speciality));
  }

  private async loadSlots(doctor: BookableDoctor): Promise<void> {
    this.slots.set(await this.catalog.getBookableSlots(doctor));
  }
}
