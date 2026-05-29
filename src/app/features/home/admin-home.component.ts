import { Component, inject } from '@angular/core';

import { AuthService } from '../../core/auth/services/auth.service';
import { HomeShellComponent } from './home-shell.component';

@Component({
  selector: 'app-admin-home',
  imports: [HomeShellComponent],
  template: `
    <app-home-shell
      eyebrow="Admin dashboard"
      title="Admin Home"
      [username]="username()"
    >
      <p>
        Manage all appointments across doctors and patients. Full admin features will be added
        in upcoming steps.
      </p>
    </app-home-shell>
  `,
})
export class AdminHomeComponent {
  private readonly auth = inject(AuthService);

  protected readonly username = () => this.auth.session()?.username ?? '';
}
