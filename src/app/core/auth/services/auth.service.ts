import { Injectable, inject, signal } from '@angular/core';
import { delay, map, Observable } from 'rxjs';

import { ApiDataService } from '../../api/services/api-data.service';
import type { ApiUser } from '../../api/models/api.models';
import type { AuthResponse } from '../models/auth-response.model';
import type { AuthSession } from '../models/auth-session.model';
import type { LoginCredentials } from '../models/login-credentials.model';
import { ROLE_HOME_ROUTES } from '../models/role-routes.model';

const SESSION_STORAGE_KEY = 'healthcare_auth_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiData = inject(ApiDataService);
  private readonly sessionSignal = signal<AuthSession | null>(this.readStoredSession());

  readonly session = this.sessionSignal.asReadonly();

  getDemoAccounts(): Observable<ApiUser[]> {
    return this.apiData.loadUsers();
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.apiData.loadUsers().pipe(
      delay(400),
      map((users) => this.authenticate(credentials, users)),
      map((response) => {
        if (response.success && response.session) {
          this.persistSession(response.session);
        }
        return response;
      }),
    );
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    this.sessionSignal.set(null);
  }

  isAuthenticated(): boolean {
    return this.sessionSignal() !== null;
  }

  private authenticate(credentials: LoginCredentials, users: readonly ApiUser[]): AuthResponse {
    const user = users.find(
      (u) =>
        u.username === credentials.username.trim() &&
        u.password === credentials.password &&
        u.role === credentials.role,
    );

    if (!user) {
      return {
        success: false,
        message: 'Invalid username, password, or role. Please try again.',
      };
    }

    const session: AuthSession = {
      userId: user.userId,
      username: user.username,
      role: user.role,
      token: `mock-token-${user.userId}`,
    };

    return {
      success: true,
      session,
      redirectPath: ROLE_HOME_ROUTES[user.role],
    };
  }

  private persistSession(session: AuthSession): void {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    this.sessionSignal.set(session);
  }

  private readStoredSession(): AuthSession | null {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  }
}
