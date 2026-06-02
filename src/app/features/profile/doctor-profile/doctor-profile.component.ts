import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormArray,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/services/auth.service';
import type { DayAvailability, DoctorProfile, WeekDay } from '../../../core/profile/models/doctor-profile.model';
import {
  GENDER_OPTIONS,
  SPECIALITY_OPTIONS,
  WEEK_DAY_OPTIONS,
} from '../../../core/profile/models/profile.constants';
import { Gender } from '../../../core/profile/models/personal-info.model';
import { ProfileStorageService } from '../../../core/profile/services/profile-storage.service';
import { ProfileShellComponent } from '../profile-shell.component';

@Component({
  selector: 'app-doctor-profile',
  imports: [ReactiveFormsModule, ProfileShellComponent],
  templateUrl: './doctor-profile.component.html',
  styleUrls: ['../profile-form.shared.css', './doctor-profile.component.css'],
})
export class DoctorProfileComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly profileStorage = inject(ProfileStorageService);
  private readonly router = inject(Router);

  protected readonly genderOptions = GENDER_OPTIONS;
  protected readonly weekDayOptions = WEEK_DAY_OPTIONS;
  protected readonly specialityOptions = SPECIALITY_OPTIONS;

  protected readonly saveMessage = signal<string | null>(null);
  protected readonly selectedSpecialities = signal<string[]>([]);

  protected readonly form = this.fb.group({
    personal: this.buildPersonalGroup(),
    educational: this.fb.group({
      degree: ['', Validators.required],
      college: ['', Validators.required],
      year: [
        new Date().getFullYear(),
        [Validators.required, Validators.min(1950), Validators.max(new Date().getFullYear())],
      ],
      certification: ['', Validators.required],
      experience: ['', Validators.required],
    }),
    clinic: this.fb.group({
      clinicName: ['', Validators.required],
      area: ['', Validators.required],
      fees: [0, [Validators.required, Validators.min(0)]],
      contact: ['', Validators.required],
    }),
    availability: this.fb.array<FormGroup>([]),
  });

  ngOnInit(): void {
    void this.loadProfile();
  }

  protected get availabilityControls(): FormGroup[] {
    return this.availabilityArray.controls as FormGroup[];
  }

  private get availabilityArray(): FormArray<FormGroup> {
    return this.form.controls.availability;
  }

  protected isSpecialitySelected(speciality: string): boolean {
    return this.selectedSpecialities().includes(speciality);
  }

  protected toggleSpeciality(speciality: string, checked: boolean): void {
    const current = this.selectedSpecialities();
    if (checked) {
      this.selectedSpecialities.set([...current, speciality]);
      return;
    }
    this.selectedSpecialities.set(current.filter((s) => s !== speciality));
  }

  protected addAvailability(entry?: DayAvailability): void {
    this.availabilityArray.push(this.createAvailabilityGroup(entry));
  }

  protected removeAvailability(index: number): void {
    this.availabilityArray.removeAt(index);
  }

  protected save(): void {
    this.saveMessage.set(null);

    if (this.selectedSpecialities().length === 0) {
      this.saveMessage.set('Select at least one speciality.');
      return;
    }

    if (this.form.invalid || this.availabilityArray.length === 0) {
      this.form.markAllAsTouched();
      if (this.availabilityArray.length === 0) {
        this.saveMessage.set('Add at least one availability slot.');
      }
      return;
    }

    const session = this.auth.session();
    if (!session) {
      return;
    }

    const raw = this.form.getRawValue();
    const profile: DoctorProfile = {
      userId: session.userId,
      personal: {
        name: raw.personal.name,
        age: Number(raw.personal.age),
        gender: raw.personal.gender as Gender,
        contact: raw.personal.contact,
        address: raw.personal.address,
      },
      educational: {
        degree: raw.educational.degree,
        college: raw.educational.college,
        year: Number(raw.educational.year),
        certification: raw.educational.certification,
        experience: raw.educational.experience,
      },
      clinic: {
        clinicName: raw.clinic.clinicName,
        area: raw.clinic.area,
        fees: Number(raw.clinic.fees),
        contact: raw.clinic.contact,
      },
      specialities: [...this.selectedSpecialities()],
      availability: raw.availability as DayAvailability[],
    };

    void this.profileStorage.saveDoctorProfile(profile).then(() => {
      this.saveMessage.set('Profile saved successfully.');
    });
  }

  protected showError(groupName: 'personal' | 'educational' | 'clinic', field: string): boolean {
    const group = this.form.get(groupName) as FormGroup | null;
    const control = group?.get(field);
    return !!control && control.invalid && control.touched;
  }

  protected showAvailabilityError(index: number, field: string): boolean {
    const control = this.availabilityArray.at(index)?.get(field);
    return !!control && control.invalid && control.touched;
  }

  private buildPersonalGroup() {
    return this.fb.group({
      name: this.fb.control('', [Validators.required, Validators.minLength(2)]),
      age: this.fb.control(30, [Validators.required, Validators.min(22), Validators.max(90)]),
      gender: this.fb.control<Gender>(Gender.Male, Validators.required),
      contact: this.fb.control('', Validators.required),
      address: this.fb.control('', Validators.required),
    });
  }

  private createAvailabilityGroup(entry?: DayAvailability): FormGroup {
    return this.fb.group({
      day: [entry?.day ?? ('mon' as WeekDay), Validators.required],
      availableTime: [entry?.availableTime ?? '', Validators.required],
    });
  }

  private async loadProfile(): Promise<void> {
    const session = this.auth.session();
    if (!session) {
      void this.router.navigateByUrl('/login');
      return;
    }

    const profile = await this.profileStorage.getDoctorProfile(session.userId);
    this.applyProfile(profile);
  }

  private applyProfile(profile: DoctorProfile): void {
    this.form.patchValue({
      personal: profile.personal,
      educational: profile.educational,
      clinic: profile.clinic,
    });
    this.selectedSpecialities.set([...profile.specialities]);
    this.availabilityArray.clear();
    profile.availability.forEach((entry) => this.addAvailability(entry));
  }
}
