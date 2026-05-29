import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/services/auth.service';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-patient-home',
  imports: [HomeShellComponent, RouterLink],
  template: `
    <app-home-shell
      eyebrow="Patient dashboard"
      title="Patient Home"
      [username]="username()"
    >
      <p>
        Browse specialities, search doctors, and book appointments. Booking workflow will be added
        in upcoming steps.
      </p>
      <a class="home-link" routerLink="/patient/profile">Manage profile →</a>
    </app-home-shell>
  `,
})
export class PatientHomeComponent {
  private readonly auth = inject(AuthService);

  protected readonly username = () => this.auth.session()?.username ?? '';
}
