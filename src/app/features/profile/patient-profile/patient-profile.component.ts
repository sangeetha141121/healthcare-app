import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/services/auth.service';
import type { PatientProfile } from '../../../core/profile/models/patient-profile.model';
import {
  BLOOD_GROUP_OPTIONS,
  GENDER_OPTIONS,
} from '../../../core/profile/models/profile.constants';
import { Gender } from '../../../core/profile/models/personal-info.model';
import { ProfileStorageService } from '../../../core/profile/services/profile-storage.service';
import { ProfileShellComponent } from '../profile-shell.component';

@Component({
  selector: 'app-patient-profile',
  imports: [ReactiveFormsModule, ProfileShellComponent],
  templateUrl: './patient-profile.component.html',
  styleUrls: ['../profile-form.shared.css', './patient-profile.component.css'],
})
export class PatientProfileComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly profileStorage = inject(ProfileStorageService);
  private readonly router = inject(Router);

  protected readonly genderOptions = GENDER_OPTIONS;
  protected readonly bloodGroupOptions = BLOOD_GROUP_OPTIONS;

  protected readonly saveMessage = signal<string | null>(null);

  protected readonly form = this.fb.group({
    personal: this.fb.group({
      name: this.fb.control('', [Validators.required, Validators.minLength(2)]),
      age: this.fb.control(25, [Validators.required, Validators.min(1), Validators.max(120)]),
      gender: this.fb.control<Gender>(Gender.Male, Validators.required),
      contact: this.fb.control('', Validators.required),
      address: this.fb.control('', Validators.required),
    }),
    medical: this.fb.group({
      allergy: this.fb.control('', Validators.required),
      disease: this.fb.control('', Validators.required),
      medication: this.fb.control('', Validators.required),
      bloodGroup: this.fb.control('', Validators.required),
      history: this.fb.control('', Validators.required),
    }),
  });

  ngOnInit(): void {
    void this.loadProfile();
  }

  protected save(): void {
    this.saveMessage.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const session = this.auth.session();
    if (!session) {
      return;
    }

    const raw = this.form.getRawValue();
    const profile: PatientProfile = {
      userId: session.userId,
      personal: {
        name: raw.personal.name,
        age: Number(raw.personal.age),
        gender: raw.personal.gender as Gender,
        contact: raw.personal.contact,
        address: raw.personal.address,
      },
      medical: {
        allergy: raw.medical.allergy,
        disease: raw.medical.disease,
        medication: raw.medical.medication,
        bloodGroup: raw.medical.bloodGroup,
        history: raw.medical.history,
      },
    };

    void this.profileStorage.savePatientProfile(profile).then(() => {
      this.saveMessage.set('Profile saved successfully.');
    });
  }

  protected showError(groupName: 'personal' | 'medical', field: string): boolean {
    const group = this.form.get(groupName) as FormGroup | null;
    const control = group?.get(field);
    return !!control && control.invalid && control.touched;
  }

  private async loadProfile(): Promise<void> {
    const session = this.auth.session();
    if (!session) {
      void this.router.navigateByUrl('/login');
      return;
    }

    const profile = await this.profileStorage.getPatientProfile(session.userId);
    this.form.patchValue({
      personal: profile.personal,
      medical: profile.medical,
    });
  }
}
