import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-profile-shell',
  imports: [RouterLink],
  template: `
    <div class="profile-layout">
      <header class="profile-topbar">
        <a class="brand-mark" routerLink="/login" aria-label="Healthcare Portal home">
          <span class="brand-icon" aria-hidden="true">+</span>
          <span class="brand-text">Healthcare Portal</span>
        </a>
        <nav class="profile-breadcrumb" aria-label="Breadcrumb">
          <a [routerLink]="homeLink()">Dashboard</a>
          <span class="breadcrumb-sep" aria-hidden="true">/</span>
          <span aria-current="page">Profile</span>
        </nav>
      </header>

      <main class="profile-main">
        <div class="profile-container">
          <header class="profile-hero">
            <div class="profile-hero-text">
              @if (badge()) {
                <span class="profile-badge">{{ badge() }}</span>
              }
              <h1>{{ title() }}</h1>
              <p class="profile-subtitle">{{ subtitle() }}</p>
            </div>
            <a class="btn-ghost" [routerLink]="homeLink()">
              <span aria-hidden="true">←</span> Back to dashboard
            </a>
          </header>

          <div class="profile-content">
            <ng-content />
          </div>
        </div>
      </main>
    </div>
  `,
  styleUrl: './profile-shell.component.css',
})
export class ProfileShellComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly homeLink = input.required<string>();
  readonly badge = input<string>('');
}
