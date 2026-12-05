import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { apiMessage } from './api-message';
import { ApiSuccess, AuthSession, User } from './models';

const TOKEN_KEY = 'accessToken';
const USER_KEY = 'user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly user = signal<User | null>(this.readUser());
  readonly error = signal<string | null>(null);

  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  restore(): void {
    if (!this.token()) {
      this.user.set(null);
      return;
    }
    this.me();
  }

  register(body: { name: string; email: string; password: string }): void {
    this.error.set(null);
    this.http.post<ApiSuccess<AuthSession>>('/api/auth/register', body).subscribe({
      next: (res) => {
        this.persist(res.data);
        void this.router.navigate(['/subjects']);
      },
      error: (error: unknown) => {
        console.error('[auth] register failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  login(body: { email: string; password: string }): void {
    this.error.set(null);
    this.http.post<ApiSuccess<AuthSession>>('/api/auth/login', body).subscribe({
      next: (res) => {
        this.persist(res.data);
        void this.router.navigate(['/subjects']);
      },
      error: (error: unknown) => {
        console.error('[auth] login failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  logout(): void {
    this.clearSession();
    void this.router.navigate(['/login']);
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }

  private me(): void {
    this.http.get<ApiSuccess<User>>('/api/auth/me').subscribe({
      next: (res) => this.persistUser(res.data),
      error: (error: unknown) => {
        console.error('[auth] me failed', error);
      },
    });
  }

  private persist(session: AuthSession): void {
    localStorage.setItem(TOKEN_KEY, session.accessToken);
    this.persistUser(session.user);
  }

  private persistUser(user: User): void {
    const stored = { ...user, id: String(user.id) };
    localStorage.setItem(USER_KEY, JSON.stringify(stored));
    this.user.set(stored);
  }

  private readUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      const user = JSON.parse(raw) as User;
      return { ...user, id: String(user.id) };
    } catch (error) {
      console.error('[auth] stored user is invalid', error);
      localStorage.removeItem(USER_KEY);
      return null;
    }
  }
}
