import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-profile-shell',
  imports: [RouterLink],
  template: `
    <main class="profile-page">
      <header class="profile-header">
        <a class="back-link" [routerLink]="homeLink()">← Back to home</a>
        <h1>{{ title() }}</h1>
        <p class="profile-subtitle">{{ subtitle() }}</p>
      </header>
      <ng-content />
    </main>
  `,
  styleUrl: './profile-shell.component.css',
})
export class ProfileShellComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly homeLink = input.required<string>();
}
