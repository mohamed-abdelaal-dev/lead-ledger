import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-success',
    standalone: true,
    imports: [RouterLink],
    template: `
    <div class="result-page">
      <div class="result-card result-card--success">
        <div class="result-icon">✅</div>
        <h1 class="result-title">Thank You!</h1>
        <p class="result-message">
          Your inquiry has been submitted successfully.
          Our team will get back to you within 24 hours.
        </p>
        <a routerLink="/" class="btn btn--primary">Return Home</a>
      </div>
    </div>
  `,
    styles: [`
    .result-page {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
    }
    .result-card {
      background: var(--color-surface);
      padding: var(--spacing-12);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-lg);
      text-align: center;
      max-width: 500px;
    }
    .result-card--success {
      border-top: 4px solid var(--color-success);
    }
    .result-icon {
      font-size: 4rem;
      margin-bottom: var(--spacing-4);
    }
    .result-title {
      font-size: var(--font-size-2xl);
      color: var(--color-primary-900);
      margin-bottom: var(--spacing-4);
    }
    .result-message {
      color: var(--color-text-secondary);
      margin-bottom: var(--spacing-8);
      line-height: var(--line-height-relaxed);
    }
  `],
})
export class SuccessComponent { }
