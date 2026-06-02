import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { ApiDataService } from '../../core/api/services/api-data.service';
import { DoctorCatalogService } from '../../core/appointment/services/doctor-catalog.service';
import type { BookableDoctor } from '../../core/appointment/models/appointment.model';
import { AppointmentPageShellComponent } from '../appointments/appointment-page-shell.component';

@Component({
  selector: 'app-specialities',
  imports: [AppointmentPageShellComponent],
  templateUrl: './specialities.component.html',
  styleUrls: ['../appointments/appointment.shared.css', './specialities.component.css'],
})
export class SpecialitiesComponent implements OnInit {
  private readonly catalog = inject(DoctorCatalogService);
  private readonly apiData = inject(ApiDataService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly specialities = this.apiData.getSpecialityNames();
  protected readonly specialityIcons = this.apiData.getSpecialityIcons();
  protected readonly selectedSpeciality = signal<string | null>(null);

  protected readonly doctors = computed(() => {
    const speciality = this.selectedSpeciality();
    return speciality ? this.catalog.getDoctorsBySpeciality(speciality) : [];
  });

  ngOnInit(): void {
    const speciality = this.route.snapshot.queryParamMap.get('speciality');
    if (speciality && this.specialities.includes(speciality)) {
      this.selectedSpeciality.set(speciality);
    }
  }

  protected selectSpeciality(name: string): void {
    this.selectedSpeciality.set(name);
  }

  protected bookDoctor(doctor: BookableDoctor): void {
    void this.router.navigate(['/patient/appointments/book'], {
      queryParams: { speciality: this.selectedSpeciality(), doctor: doctor.id },
    });
  }

  protected specialityIcon(name: string): string {
    return this.specialityIcons[name] ?? 'SP';
  }

  protected doctorInitials(name: string): string {
    return name
      .replace('Dr. ', '')
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}
