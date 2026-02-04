import { Component } from '@angular/core';

@Component({
    selector: 'app-footer',
    standalone: true,
    template: `
    <footer class="footer">
      <div class="footer__container">
        <p class="footer__copyright">© 2024 LeadLedger Suite. All rights reserved.</p>
        <nav class="footer__nav">
          <a href="#" class="footer__link">Privacy Policy</a>
          <a href="#" class="footer__link">Terms of Service</a>
          <a href="#" class="footer__link">Contact</a>
        </nav>
      </div>
    </footer>
  `,
    styles: [`
    .footer {
      background: var(--color-secondary-800);
      color: var(--color-text-muted);
      padding: var(--spacing-6) var(--spacing-4);
    }
    .footer__container {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--spacing-4);
    }
    @media (min-width: 640px) {
      .footer__container {
        flex-direction: row;
        justify-content: space-between;
      }
    }
    .footer__copyright {
      font-size: var(--font-size-sm);
      margin: 0;
    }
    .footer__nav {
      display: flex;
      gap: var(--spacing-6);
    }
    .footer__link {
      font-size: var(--font-size-sm);
      color: var(--color-text-muted);
      transition: color var(--transition-fast);
    }
    .footer__link:hover {
      color: white;
    }
  `],
})
export class FooterComponent { }
