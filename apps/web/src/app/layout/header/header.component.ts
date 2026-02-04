import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [RouterLink],
    template: `
    <header class="header">
      <div class="header__container">
        <a routerLink="/" class="header__logo">
          <span class="header__logo-icon">📋</span>
          <span class="header__logo-text">LeadLedger</span>
        </a>
        <nav class="header__nav">
          <a routerLink="/submit" class="btn btn--accent">Get Started</a>
        </nav>
      </div>
    </header>
  `,
    styles: [`
    .header {
      background: linear-gradient(135deg, var(--color-primary-900), var(--color-primary-800));
      padding: var(--spacing-4) var(--spacing-6);
      box-shadow: var(--shadow-md);
    }
    .header__container {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header__logo {
      display: flex;
      align-items: center;
      gap: var(--spacing-2);
      color: white;
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      text-decoration: none;
    }
    .header__logo-icon {
      font-size: 1.5rem;
    }
  `],
})
export class HeaderComponent { }
