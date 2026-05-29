import { Component, inject } from '@angular/core';

import { AuthService } from '../../core/auth/services/auth.service';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-patient-home',
  imports: [HomeShellComponent],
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
    </app-home-shell>
  `,
})
export class PatientHomeComponent {
  private readonly auth = inject(AuthService);

  protected readonly username = () => this.auth.session()?.username ?? '';
}
