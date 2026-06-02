import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import type { ApiUser } from '../../core/api/models/api.models';
import type { LoginCredentials } from '../../core/auth/models/login-credentials.model';
import { UserRole } from '../../core/auth/models/user-role.model';
import { AuthService } from '../../core/auth/services/auth.service';

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly roles = [
    { value: UserRole.Admin, label: 'Admin' },
    { value: UserRole.Doctor, label: 'Doctor' },
    { value: UserRole.Patient, label: 'Patient' },
  ] as const;

  protected readonly demoAccounts = signal<readonly ApiUser[]>([]);

  protected readonly isSubmitting = signal(false);
  protected readonly authError = signal<string | null>(null);

  protected readonly form = this.fb.group({
    username: this.fb.control('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(50),
      Validators.pattern(USERNAME_PATTERN),
    ]),
    password: this.fb.control('', [
      Validators.required,
      Validators.minLength(6),
      Validators.maxLength(128),
    ]),
    role: this.fb.control<UserRole | ''>('', Validators.required),
  });

  ngOnInit(): void {
    this.auth.getDemoAccounts().subscribe((accounts) => this.demoAccounts.set(accounts));
  }

  protected submit(): void {
    this.authError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const credentials = this.form.getRawValue() as LoginCredentials;
    this.isSubmitting.set(true);

    this.auth
      .login(credentials)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe((response) => {
        if (response.success && response.redirectPath) {
          void this.router.navigateByUrl(response.redirectPath);
          return;
        }

        this.authError.set(response.message ?? 'Login failed. Please try again.');
      });
  }

  protected fillDemo(username: string, password: string, role: UserRole): void {
    this.form.patchValue({ username, password, role });
    this.authError.set(null);
  }

  protected showError(controlName: keyof LoginCredentials): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && control.touched;
  }

  protected errorMessage(controlName: keyof LoginCredentials): string {
    const control = this.form.controls[controlName];

    if (!control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (control.errors['minlength']) {
      return `Minimum ${control.errors['minlength'].requiredLength} characters required.`;
    }
    if (control.errors['maxlength']) {
      return `Maximum ${control.errors['maxlength'].requiredLength} characters allowed.`;
    }
    if (control.errors['pattern']) {
      return 'Only letters, numbers, dots, underscores, and hyphens are allowed.';
    }

    return 'Invalid value.';
  }
}
