import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/services/auth.service';

@Component({
  selector: 'app-home-shell',
  imports: [RouterLink],
  template: `
    <div class="dashboard-layout">
      <header class="dashboard-topbar">
        <a class="brand-mark" routerLink="/login" aria-label="Healthcare Portal home">
          <span class="brand-icon" aria-hidden="true">+</span>
          <span class="brand-text">Healthcare Portal</span>
        </a>
        <div class="topbar-actions">
          @if (profileLink()) {
            <a class="btn-ghost" [routerLink]="profileLink()">My profile</a>
          }
          <button type="button" class="btn-ghost btn-ghost--danger" (click)="logout()">
            Sign out
          </button>
        </div>
      </header>

      <main class="dashboard-main">
        <div class="dashboard-container">
          <header class="dashboard-hero">
            <div class="dashboard-hero-text">
              @if (badge()) {
                <span class="dashboard-badge">{{ badge() }}</span>
              }
              <h1>{{ title() }}</h1>
              <p class="dashboard-subtitle">{{ subtitle() }}</p>
              <p class="dashboard-user">
                Signed in as <strong>{{ username() }}</strong>
              </p>
            </div>
          </header>

          <div class="dashboard-content">
            <ng-content />
          </div>
        </div>
      </main>
    </div>
  `,
  styleUrl: './home-shell.component.css',
})
export class HomeShellComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly username = input.required<string>();
  readonly badge = input<string>('');
  readonly profileLink = input<string>('');

  protected logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
