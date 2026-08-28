import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginRequest {
  userName: string;
  password: string;
}

export interface RegisterRequest {
  userName: string;
  email: string;
  password: string;
}

export interface APIResponse<T> {
  message: string;
  status: number;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly API_URL =
    'http://localhost:8080/api/v1/auth';

  private readonly TOKEN_KEY =
    'jwtToken';

  private readonly USER_ID_KEY =
    'userId';


  // ==========================================
  // LOGIN
  // ==========================================

  login(
    request: LoginRequest
  ): Observable<APIResponse<string>> {

    return this.http.post<APIResponse<string>>(
      `${this.API_URL}/login`,
      request
    );
  }


  // ==========================================
  // REGISTER
  // ==========================================

  register(
    request: RegisterRequest
  ): Observable<APIResponse<string>> {

    return this.http.post<APIResponse<string>>(
      `${this.API_URL}/customer_signup`,
      request
    );
  }


  // ==========================================
  // SAVE JWT
  // ==========================================

  saveToken(token: string): void {

    sessionStorage.setItem(
      this.TOKEN_KEY,
      token
    );

    localStorage.removeItem(this.TOKEN_KEY);
  }


  // ==========================================
  // GET JWT
  // ==========================================

  getToken(): string | null {

    return sessionStorage.getItem(
      this.TOKEN_KEY
    );
  }


  // ==========================================
  // SAVE USER ID
  // ==========================================

  saveUserId(userId: number): void {

    sessionStorage.setItem(
      this.USER_ID_KEY,
      userId.toString()
    );

    localStorage.removeItem(this.USER_ID_KEY);
  }


  // ==========================================
  // GET USER ID
  // ==========================================

  getUserId(): number | null {

    const userId =
      sessionStorage.getItem(this.USER_ID_KEY);

    if (!userId) {
      return null;
    }

    const id = Number(userId);

    return Number.isNaN(id)
      ? null
      : id;
  }


  // ==========================================
  // CHECK LOGIN
  // ==========================================

  isLoggedIn(): boolean {

    const token = this.getToken();

    return !!token;
  }


  // ==========================================
  // LOGOUT
  // ==========================================

  logout(): void {

    // Remove JWT
    localStorage.removeItem(
      this.TOKEN_KEY
    );

    sessionStorage.removeItem(
      this.TOKEN_KEY
    );

    // Remove User ID
    localStorage.removeItem(
      this.USER_ID_KEY
    );

    sessionStorage.removeItem(
      this.USER_ID_KEY
    );

    // Go to login page
    this.router.navigate(['/login']);
  }

}