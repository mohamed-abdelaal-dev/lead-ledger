import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-header">
          <span class="login-logo">📋</span>
          <h1 class="login-title">LeadLedger Admin</h1>
          <p class="login-subtitle">Sign in to manage your leads</p>
        </div>

        @if (error()) {
          <div class="alert alert--error">{{ error() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email" class="form-label">Email</label>
            <input
              type="email"
              id="email"
              formControlName="email"
              class="form-input"
              placeholder="admin@leadledger.com"
            >
          </div>

          <div class="form-group">
            <label for="password" class="form-label">Password</label>
            <input
              type="password"
              id="password"
              formControlName="password"
              class="form-input"
              placeholder="••••••••"
            >
          </div>

          <button
            type="submit"
            class="btn btn--accent btn--lg login-btn"
            [disabled]="isLoading()"
          >
            @if (isLoading()) {
              <span class="spinner"></span>
              Signing in...
            } @else {
              Sign In
            }
          </button>
        </form>

        <div class="login-footer">
          <p>Demo credentials:</p>
          <p><strong>Admin:</strong> admin&#64;leadledger.com / admin123</p>
          <p><strong>Agent:</strong> agent&#64;leadledger.com / agent123</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--color-primary-900), var(--color-primary-700));
      padding: var(--spacing-4);
    }
    .login-card {
      background: var(--color-surface);
      padding: var(--spacing-10);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xl);
      width: 100%;
      max-width: 400px;
    }
    .login-header {
      text-align: center;
      margin-bottom: var(--spacing-8);
    }
    .login-logo {
      font-size: 3rem;
    }
    .login-title {
      font-size: var(--font-size-2xl);
      color: var(--color-primary-900);
      margin: var(--spacing-4) 0 var(--spacing-2);
    }
    .login-subtitle {
      color: var(--color-text-secondary);
      margin: 0;
    }
    .login-btn {
      width: 100%;
      margin-top: var(--spacing-2);
    }
    .login-footer {
      margin-top: var(--spacing-6);
      padding-top: var(--spacing-6);
      border-top: 1px solid var(--color-border);
      font-size: var(--font-size-xs);
      color: var(--color-text-muted);
      text-align: center;
    }
    .login-footer p {
      margin: var(--spacing-1) 0;
    }
  `],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoading = signal(false);
  error = signal<string | null>(null);

  form: FormGroup = this.fb.group({
    email: ['admin@leadledger.com', [Validators.required, Validators.email]],
    password: ['admin123', [Validators.required, Validators.minLength(6)]],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;

    this.isLoading.set(true);
    this.error.set(null);

    try {
      await this.authService.login(this.form.value.email, this.form.value.password);
      this.router.navigate(['/dashboard']);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      this.error.set(errorObj.message || 'Login failed. Please check your credentials.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
