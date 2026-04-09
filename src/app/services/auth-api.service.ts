import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';

export type LoginRequest = {
  email: string;
  password: string;
};

export type TokenResponse = {
  access_token: string;
  token_type?: string;
};

export type RegisterRequest = {
  name: string;
  surname: string;
  email: string;
  password: string;
  privacy_level: number;
};

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly authBaseUrl = API_CONFIG.authBaseUrl;

  login(payload: LoginRequest): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(
      `${this.authBaseUrl}${API_CONFIG.endpoints.login}`,
      payload
    );
  }

  register(payload: RegisterRequest): Observable<unknown> {
    return this.http.post<unknown>(
      `${this.authBaseUrl}${API_CONFIG.endpoints.register}`,
      payload
    );
  }
}

