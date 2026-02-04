import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [RouterLink],
    template: `
    <div class="hero">
      <div class="hero__content">
        <h1 class="hero__title">
          Grow Your Business with
          <span class="hero__accent">LeadLedger</span>
        </h1>
        <p class="hero__description">
          Submit your inquiry and our team will help you achieve your business goals.
          We specialize in converting leads into lasting partnerships.
        </p>
        <div class="hero__actions">
          <a routerLink="/submit" class="btn btn--accent btn--lg">
            Submit Your Inquiry →
          </a>
        </div>
      </div>
      <div class="hero__features">
        <div class="feature">
          <div class="feature__icon">⚡</div>
          <h3 class="feature__title">Fast Response</h3>
          <p class="feature__text">Get a response within 24 hours</p>
        </div>
        <div class="feature">
          <div class="feature__icon">🔒</div>
          <h3 class="feature__title">Secure & Private</h3>
          <p class="feature__text">Your data is protected</p>
        </div>
        <div class="feature">
          <div class="feature__icon">🎯</div>
          <h3 class="feature__title">Expert Team</h3>
          <p class="feature__text">Dedicated professionals</p>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .hero {
      max-width: 1000px;
      margin: 0 auto;
      text-align: center;
    }
    .hero__content {
      padding: var(--spacing-8) 0;
    }
    .hero__title {
      font-size: var(--font-size-4xl);
      font-weight: var(--font-weight-bold);
      color: var(--color-primary-900);
      margin-bottom: var(--spacing-6);
      line-height: 1.2;
    }
    .hero__accent {
      color: var(--color-accent);
    }
    .hero__description {
      font-size: var(--font-size-lg);
      color: var(--color-text-secondary);
      max-width: 600px;
      margin: 0 auto var(--spacing-8);
      line-height: var(--line-height-relaxed);
    }
    .hero__features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--spacing-6);
      margin-top: var(--spacing-12);
    }
    .feature {
      background: var(--color-surface);
      padding: var(--spacing-6);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-md);
      transition: transform var(--transition-normal), box-shadow var(--transition-normal);
    }
    .feature:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }
    .feature__icon {
      font-size: 2.5rem;
      margin-bottom: var(--spacing-4);
    }
    .feature__title {
      font-size: var(--font-size-lg);
      font-weight: var(--font-weight-semibold);
      color: var(--color-primary-800);
      margin-bottom: var(--spacing-2);
    }
    .feature__text {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
      margin: 0;
    }
  `],
})
export class HomeComponent { }
