import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth/services/auth.service';

@Component({
  selector: 'app-home-shell',
  template: `
    <main class="home-page">
      <header class="home-header">
        <div>
          <p class="home-eyebrow">{{ eyebrow() }}</p>
          <h1>{{ title() }}</h1>
          <p class="home-subtitle">Signed in as <strong>{{ username() }}</strong></p>
        </div>
        <button type="button" class="btn-outline" (click)="logout()">Sign out</button>
      </header>
      <section class="home-content">
        <ng-content />
      </section>
    </main>
  `,
  styleUrl: './home-shell.component.css',
})
export class HomeShellComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly title = input.required<string>();
  readonly eyebrow = input.required<string>();
  readonly username = input.required<string>();

  protected logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
