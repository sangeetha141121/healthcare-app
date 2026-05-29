import { Component, inject } from '@angular/core';

import { AuthService } from '../../core/auth/services/auth.service';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-doctor-home',
  imports: [HomeShellComponent],
  template: `
    <app-home-shell
      eyebrow="Doctor dashboard"
      title="Doctor Home"
      [username]="username()"
    >
      <p>
        View appointments, patient details, and manage your schedule. Dashboard widgets will be
        added in upcoming steps.
      </p>
    </app-home-shell>
  `,
})
export class DoctorHomeComponent {
  private readonly auth = inject(AuthService);

  protected readonly username = () => this.auth.session()?.username ?? '';
}
