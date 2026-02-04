import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-lead-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="form-page">
      <div class="form-container">
        <div class="form-header">
          <h1 class="form-title">Submit Your Inquiry</h1>
          <p class="form-subtitle">Fill out the form below and we'll get back to you shortly</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">
          <!-- Honeypot field (hidden from users, visible to bots) -->
          <div class="honeypot" aria-hidden="true">
            <input type="text" formControlName="website" tabindex="-1" autocomplete="off">
          </div>

          <div class="form-group">
            <label for="fullName" class="form-label">Full Name *</label>
            <input
              type="text"
              id="fullName"
              formControlName="fullName"
              class="form-input"
              [class.form-input--error]="isFieldInvalid('fullName')"
              placeholder="John Smith"
            >
            @if (isFieldInvalid('fullName')) {
              <span class="form-error">Please enter your full name (2-100 characters)</span>
            }
          </div>

          <div class="form-group">
            <label for="email" class="form-label">Email Address *</label>
            <input
              type="email"
              id="email"
              formControlName="email"
              class="form-input"
              [class.form-input--error]="isFieldInvalid('email')"
              placeholder="john@example.com"
            >
            @if (isFieldInvalid('email')) {
              <span class="form-error">Please enter a valid email address</span>
            }
          </div>

          <div class="form-group">
            <label for="phone" class="form-label">Phone Number *</label>
            <input
              type="tel"
              id="phone"
              formControlName="phone"
              class="form-input"
              [class.form-input--error]="isFieldInvalid('phone')"
              placeholder="+1 234 567 890"
            >
            @if (isFieldInvalid('phone')) {
              <span class="form-error">Please enter a valid phone number</span>
            }
          </div>

          <div class="form-group">
            <label for="notes" class="form-label">Message (Optional)</label>
            <textarea
              id="notes"
              formControlName="notes"
              class="form-input form-textarea"
              placeholder="Tell us about your needs..."
              rows="4"
            ></textarea>
          </div>

          <div class="form-group">
            <label class="checkbox">
              <input type="checkbox" formControlName="consent">
              <span class="checkbox__label">
                I consent to LeadLedger processing my data for the purpose of responding to my inquiry. *
              </span>
            </label>
            @if (isFieldInvalid('consent')) {
              <span class="form-error">You must consent to continue</span>
            }
          </div>

          <button
            type="submit"
            class="btn btn--accent btn--lg form-submit"
            [disabled]="isSubmitting()"
          >
            @if (isSubmitting()) {
              <span class="spinner"></span>
              Submitting...
            } @else {
              Submit Inquiry
            }
          </button>
        </form>
      </div>
    </div>
  `,
    styles: [`
    .form-page {
      max-width: 600px;
      margin: 0 auto;
    }
    .form-container {
      background: var(--color-surface);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-lg);
      padding: var(--spacing-8);
    }
    .form-header {
      text-align: center;
      margin-bottom: var(--spacing-8);
    }
    .form-title {
      font-size: var(--font-size-2xl);
      color: var(--color-primary-900);
      margin-bottom: var(--spacing-2);
    }
    .form-subtitle {
      color: var(--color-text-secondary);
      margin: 0;
    }
    .form-textarea {
      resize: vertical;
      min-height: 100px;
    }
    .form-submit {
      width: 100%;
      margin-top: var(--spacing-4);
    }
    .honeypot {
      position: absolute;
      left: -9999px;
      opacity: 0;
      height: 0;
    }
  `],
})
export class LeadFormComponent {
    private fb = inject(FormBuilder);
    private http = inject(HttpClient);
    private router = inject(Router);

    isSubmitting = signal(false);

    form: FormGroup = this.fb.group({
        fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required, Validators.pattern(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)]],
        notes: [''],
        consent: [false, Validators.requiredTrue],
        website: [''], // Honeypot field
    });

    isFieldInvalid(field: string): boolean {
        const control = this.form.get(field);
        return !!(control && control.invalid && (control.dirty || control.touched));
    }

    onSubmit(): void {
        if (this.form.invalid) {
            Object.keys(this.form.controls).forEach(key => {
                this.form.get(key)?.markAsTouched();
            });
            return;
        }

        this.isSubmitting.set(true);

        const formValue = this.form.value;
        const payload = {
            fullName: formValue.fullName,
            email: formValue.email,
            phone: formValue.phone,
            notes: formValue.notes || undefined,
            consent: formValue.consent,
            honeypot: formValue.website, // Send honeypot value
        };

        this.http.post(`${environment.apiUrl}/leads/public/submit`, payload).subscribe({
            next: () => {
                this.router.navigate(['/success']);
            },
            error: (err) => {
                console.error('Submission error:', err);
                this.isSubmitting.set(false);
                this.router.navigate(['/error']);
            },
        });
    }
}
