import { Injectable, computed, inject, signal } from '@angular/core';
import { Session, isAuthApiError } from '@supabase/supabase-js';
import { SupabaseService } from './supabase';
import { ToastService } from './toast';

const EXPECTED_ERROR_CODES: readonly string[] = [
  'invalid_credentials',
  'user_already_exists',
  'email_exists',
];

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly auth = inject(SupabaseService).client.auth;
  private readonly toastService = inject(ToastService);

  readonly session = signal<Session | null>(null);
  readonly isReady = signal(false);
  readonly isSaving = signal(false);
  readonly isLoggedIn = computed(() => this.session() !== null);
  readonly isGuest = computed(() => this.session()?.user.is_anonymous ?? false);
  readonly userName = computed<string>(() => this.session()?.user.user_metadata['name'] ?? '');

  constructor() {
    this.auth.onAuthStateChange((_event, session) => {
      this.session.set(session);
      this.isReady.set(true);
    });
  }

  async logIn(email: string, password: string): Promise<boolean> {
    return this.runAuth(() =>
      this.auth.signInWithPassword({ email: this.normalizeEmail(email), password }),
    );
  }

  async logInAsGuest(): Promise<boolean> {
    return this.runAuth(() => this.auth.signInAnonymously());
  }

  async signUp(name: string, email: string, password: string): Promise<boolean> {
    return this.runAuth(() =>
      this.auth.signUp({
        email: this.normalizeEmail(email),
        password,
        options: { data: { name: name.trim() } },
      }),
    );
  }

  async logOut(): Promise<boolean> {
    return this.runAuth(() => this.auth.signOut());
  }

  private async runAuth(request: () => Promise<{ error: unknown }>): Promise<boolean> {
    this.isSaving.set(true);
    try {
      const { error } = await request();
      if (error) throw error;
      return true;
    } catch (error) {
      this.handleError(error);
      return false;
    } finally {
      this.isSaving.set(false);
    }
  }

  private handleError(error: unknown): void {
    if (isAuthApiError(error) && EXPECTED_ERROR_CODES.includes(error.code ?? '')) return;
    this.toastService.showToast('Something went wrong. Please try again.');
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}
