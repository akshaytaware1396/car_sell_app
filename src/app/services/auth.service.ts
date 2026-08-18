import { Injectable, signal, computed, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { Observable, tap, catchError, throwError } from "rxjs";
import { LoginCredentials, SignupData, User } from "../models/user.model";
import { API_BASE_URL } from "./api.service";

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly SESSION_KEY = "ng_demo_current_user";
  private readonly TOKEN_KEY = "ng_auth_token";

  // Signals for reactive auth state
  readonly currentUser = signal<User | null>(this.loadStoredSession());
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  // ── API Auth Methods ──────────────────────────────────────────

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/login`, {
        identifier: credentials.identifier,
        password: credentials.password,
      })
      .pipe(
        tap((res) => {
          this.persistSession(res.user, res.token, credentials.rememberMe ?? false);
        }),
        catchError((err) => {
          const msg = err?.error?.message || "Invalid credentials. Please try again.";
          return throwError(() => new Error(msg));
        })
      );
  }

  register(signupData: SignupData): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/register`, {
        name: signupData.name,
        email: signupData.email,
        username: signupData.username,
        password: signupData.password,
      })
      .pipe(
        catchError((err) => {
          const msg = err?.error?.message || "Registration failed. Please try again.";
          return throwError(() => new Error(msg));
        })
      );
  }

  updateProfile(userId: string, data: Partial<User>): Observable<User> {
    return this.http
      .put<User>(`${API_BASE_URL}/users/${userId}`, data)
      .pipe(
        tap((updatedUser) => {
          const storage = localStorage.getItem(this.SESSION_KEY) ? localStorage : sessionStorage;
          const sanitized = { ...updatedUser };
          delete sanitized.password;
          this.currentUser.set(sanitized);
          storage.setItem(this.SESSION_KEY, JSON.stringify(sanitized));
        }),
        catchError((err) => {
          const msg = err?.error?.message || "Profile update failed.";
          return throwError(() => new Error(msg));
        })
      );
  }

  changePassword(userId: string, oldPassword: string, newPassword: string): Observable<{ message: string }> {
    return this.http
      .patch<{ message: string }>(`${API_BASE_URL}/users/${userId}/password`, {
        oldPassword,
        newPassword,
      })
      .pipe(
        catchError((err) => {
          const msg = err?.error?.message || "Password change failed.";
          return throwError(() => new Error(msg));
        })
      );
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY) || sessionStorage.getItem(this.TOKEN_KEY);
  }

  logout(redirectTo: string = "/login"): void {
    this.currentUser.set(null);
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.SESSION_KEY);
    sessionStorage.removeItem(this.TOKEN_KEY);
    if (redirectTo) {
      this.router.navigate([redirectTo]);
    }
  }

  // ── Helpers ───────────────────────────────────────────────────

  private persistSession(user: User, token: string, rememberMe: boolean): void {
    const sanitized: User = { ...user };
    delete sanitized.password;
    this.currentUser.set(sanitized);
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(this.SESSION_KEY, JSON.stringify(sanitized));
    storage.setItem(this.TOKEN_KEY, token);
  }

  private loadStoredSession(): User | null {
    try {
      const stored =
        localStorage.getItem(this.SESSION_KEY) ||
        sessionStorage.getItem(this.SESSION_KEY);
      if (stored) return JSON.parse(stored) as User;
    } catch {
      return null;
    }
    return null;
  }
}
