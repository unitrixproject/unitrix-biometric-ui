import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from './api.config';

export type AuthErrorKind = 'invalid-credentials' | 'network' | 'server';

export class AuthError extends Error {
  constructor(readonly kind: AuthErrorKind) {
    super(kind);
  }
}

function toAuthError(error: unknown): AuthError {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return new AuthError('network');
    }
    if (error.status === 401 || error.status === 400) {
      return new AuthError('invalid-credentials');
    }
  }
  return new AuthError('server');
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface LoginResponse {
  mfaRequired: boolean;
  mfaToken?: string;
  tokens?: TokenPair;
}

interface MeResponse {
  userId: string;
  companyId: string;
  email: string;
  name: string;
  permissions: string[];
}

const ACCESS_TOKEN_KEY = 'unitrix_dashboard_access_token';
const REFRESH_TOKEN_KEY = 'unitrix_dashboard_refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly accessToken = signal<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY));
  private readonly refreshToken = signal<string | null>(localStorage.getItem(REFRESH_TOKEN_KEY));
  readonly currentUser = signal<MeResponse | null>(null);

  readonly isAuthenticated = computed(() => this.accessToken() !== null);

  constructor(private readonly http: HttpClient) {}

  getAccessToken(): string | null {
    return this.accessToken();
  }

  getRefreshToken(): string | null {
    return this.refreshToken();
  }

  hasPermission(key: string): boolean {
    const permissions = this.currentUser()?.permissions ?? [];
    return permissions.includes('*') || permissions.includes(key);
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    let response: LoginResponse;
    try {
      response = await firstValueFrom(
        this.http.post<LoginResponse>(`${API_BASE_URL}/auth/login`, { email, password }),
      );
    } catch (error) {
      throw toAuthError(error);
    }
    if (response.tokens) {
      this.setTokens(response.tokens);
    }
    return response;
  }

  async verifyMfa(mfaToken: string, code: string): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<LoginResponse>(`${API_BASE_URL}/auth/mfa/verify`, { mfaToken, code }),
    );
    if (response.tokens) {
      this.setTokens(response.tokens);
    }
  }

  async refresh(): Promise<string | null> {
    const refreshToken = this.refreshToken();
    if (!refreshToken) {
      return null;
    }
    try {
      const tokens = await firstValueFrom(
        this.http.post<TokenPair>(`${API_BASE_URL}/auth/refresh`, { refreshToken }),
      );
      this.setTokens(tokens);
      return tokens.accessToken;
    } catch {
      this.logout();
      return null;
    }
  }

  async loadMe(): Promise<MeResponse | null> {
    if (!this.accessToken()) {
      return null;
    }
    try {
      const me = await firstValueFrom(this.http.get<MeResponse>(`${API_BASE_URL}/auth/me`));
      this.currentUser.set(me);
      return me;
    } catch {
      return null;
    }
  }

  logout(): void {
    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.currentUser.set(null);
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  private setTokens(tokens: TokenPair): void {
    this.accessToken.set(tokens.accessToken);
    this.refreshToken.set(tokens.refreshToken);
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}
