import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '@env/environment';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;
  private readonly tokenKey = environment.auth.tokenKey;
  private readonly refreshKey = environment.auth.refreshTokenKey;

  readonly user = signal<UserProfile | null>(null);
  readonly isAuthenticated = signal(false);

  constructor(private http: HttpClient) {
    this.restoreSession();
  }

  login(req: LoginRequest): Observable<AuthTokens> {
    return this.http.post<AuthTokens>(`${this.baseUrl}/login`, req).pipe(
      tap((tokens) => this.setSession(tokens)),
    );
  }

  register(req: RegisterRequest): Observable<UserProfile> {
    return this.http.post<UserProfile>(`${this.baseUrl}/register`, req);
  }

  refresh(): Observable<AuthTokens> {
    const refreshToken = localStorage.getItem(this.refreshKey);
    return this.http
      .post<AuthTokens>(`${this.baseUrl}/refresh`, { refreshToken })
      .pipe(tap((tokens) => this.setSession(tokens)));
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshKey);
    this.user.set(null);
    this.isAuthenticated.set(false);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private setSession(tokens: AuthTokens): void {
    localStorage.setItem(this.tokenKey, tokens.accessToken);
    localStorage.setItem(this.refreshKey, tokens.refreshToken);
    this.isAuthenticated.set(true);
    this.decodeUser(tokens.accessToken);
  }

  private restoreSession(): void {
    const token = this.getAccessToken();
    if (token) {
      this.isAuthenticated.set(true);
      this.decodeUser(token);
    }
  }

  private decodeUser(token: string): void {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      this.user.set({
        id: payload.sub || payload.userId,
        email: payload.email,
        displayName: payload.name || payload.displayName,
        role: payload.role || 'user',
      });
    } catch {
      this.logout();
    }
  }
}
