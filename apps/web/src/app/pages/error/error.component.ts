import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-error',
    standalone: true,
    imports: [RouterLink],
    template: `
    <div class="result-page">
      <div class="result-card result-card--error">
        <div class="result-icon">❌</div>
        <h1 class="result-title">Oops!</h1>
        <p class="result-message">
          Something went wrong while submitting your inquiry.
          Please try again or contact us directly.
        </p>
        <div class="result-actions">
          <a routerLink="/submit" class="btn btn--primary">Try Again</a>
          <a routerLink="/" class="btn btn--secondary">Return Home</a>
        </div>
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
    .result-card--error {
      border-top: 4px solid var(--color-error);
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
    .result-actions {
      display: flex;
      gap: var(--spacing-4);
      justify-content: center;
    }
  `],
})
export class ErrorComponent { }
