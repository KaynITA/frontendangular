import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  AuthApiService,
  LoginRequest,
  RegisterRequest
} from './auth-api.service';

export type LoginCredentials = LoginRequest;
export type RegisterPayload = RegisterRequest;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authApi = inject(AuthApiService);
  private readonly tokenStorageKey = 'auth_token';

  readonly isAuthenticated = signal(this.readToken() !== null);

  async login(credentials: LoginCredentials): Promise<boolean> {
    const email = credentials.email.trim();
    const password = credentials.password.trim();

    if (!email || !password) {
      return false;
    }

    const response = await firstValueFrom(
      this.authApi.login({
        email,
        password
      })
    );

    if (!response.access_token) {
      return false;
    }

    localStorage.setItem(this.tokenStorageKey, response.access_token);
    this.isAuthenticated.set(true);
    return true;
  }

  async register(payload: RegisterPayload): Promise<void> {
    await firstValueFrom(this.authApi.register(payload));
  }

  logout(): void {
    localStorage.removeItem(this.tokenStorageKey);
    this.isAuthenticated.set(false);
  }

  private readToken(): string | null {
    return localStorage.getItem(this.tokenStorageKey);
  }
}

