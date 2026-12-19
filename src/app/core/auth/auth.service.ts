import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, throwError, delay, tap, catchError } from 'rxjs';
import { AuthSession, AuthUser, UserRole } from './auth.model';
import { StorageUtils } from '../../shared/utils/storage.utils';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly SESSION_KEY = 'sakai_v22_auth_session';

  private readonly _session = signal<AuthSession | null>(this.restoreSession());

  readonly session = this._session.asReadonly();
  readonly currentUser = computed<AuthUser | null>(() => this._session()?.user ?? null);
  readonly accessToken = computed<string | null>(() => this._session()?.accessToken ?? null);
  readonly refreshToken = computed<string | null>(() => this._session()?.refreshToken ?? null);
  readonly isAuthenticated = computed<boolean>(() => {
    const s = this._session();
    return !!s && s.expiresAt > Date.now();
  });

  private restoreSession(): AuthSession | null {
    const saved = StorageUtils.safeParse<AuthSession | null>(
      localStorage.getItem(this.SESSION_KEY),
      null,
    );
    if (saved && saved.expiresAt > Date.now()) {
      return saved;
    }
    localStorage.removeItem(this.SESSION_KEY);
    return null;
  }

  hasRole(requiredRoles: UserRole[]): boolean {
    const user = this.currentUser();
    if (!user) return false;
    return requiredRoles.some((role) => user.roles.includes(role));
  }

  login(email: string, role: UserRole = 'ADMIN'): void {
    const mockSession: AuthSession = {
      accessToken: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(email)}.initial`,
      refreshToken: StorageUtils.generateId(),
      expiresAt: Date.now() + 60 * 60 * 1000,
      user: {
        id: StorageUtils.generateId(),
        name: email.split('@')[0],
        email,
        roles: [role],
      },
    };

    this.persistSession(mockSession);
  }

  refreshAccessToken(): Observable<AuthSession> {
    const current = this._session();
    if (!current?.refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    const rotatedSession: AuthSession = {
      ...current,
      accessToken: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(current.user.email)}.refreshed_${Date.now()}`,
      refreshToken: StorageUtils.generateId(),
      expiresAt: Date.now() + 60 * 60 * 1000,
    };

    return of(rotatedSession).pipe(
      delay(300),
      tap((newSession) => this.persistSession(newSession)),
      catchError((err) => {
        this.logout();
        return throwError(() => err);
      }),
    );
  }

  private persistSession(session: AuthSession): void {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    this._session.set(session);
  }

  logout(returnUrl?: string): void {
    localStorage.removeItem(this.SESSION_KEY);
    this._session.set(null);
    this.router.navigate(['/login'], {
      queryParams: returnUrl ? { returnUrl } : undefined,
    });
  }
}
