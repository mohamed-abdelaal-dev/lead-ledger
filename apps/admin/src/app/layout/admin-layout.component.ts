import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
    selector: 'app-admin-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    template: `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="sidebar-header">
          <span class="sidebar-logo">📋 LeadLedger</span>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📊</span>
            Dashboard
          </a>
          <a routerLink="/leads" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">👥</span>
            Leads
          </a>
          @if (authService.hasRole(['Admin', 'Agent'])) {
            <a routerLink="/audit" routerLinkActive="active" class="nav-item">
              <span class="nav-icon">📝</span>
              Audit Log
            </a>
          }
          @if (authService.hasRole(['Admin'])) {
            <a routerLink="/users" routerLinkActive="active" class="nav-item">
              <span class="nav-icon">⚙️</span>
              Users
            </a>
          }
        </nav>
        <div class="sidebar-footer">
          <div class="user-info">
            <span class="user-name">{{ authService.user()?.fullName }}</span>
            <span class="user-role">{{ authService.user()?.role }}</span>
          </div>
          <button class="btn btn--ghost logout-btn" (click)="onLogout()">Logout</button>
        </div>
      </aside>
      <main class="admin-main">
        <header class="admin-header">
          <h2 class="header-title">Admin Dashboard</h2>
          <div class="header-user">
            {{ authService.user()?.email }}
          </div>
        </header>
        <div class="admin-content">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
    styles: [`
    .sidebar-header {
      padding: var(--spacing-6);
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .sidebar-logo {
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
    }
    .sidebar-nav {
      flex: 1;
      padding: var(--spacing-4) 0;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
      padding: var(--spacing-3) var(--spacing-6);
      color: rgba(255,255,255,0.7);
      text-decoration: none;
      transition: all var(--transition-fast);
    }
    .nav-item:hover, .nav-item.active {
      background: rgba(255,255,255,0.1);
      color: white;
    }
    .nav-item.active {
      border-inline-end: 3px solid var(--color-accent);
    }
    .nav-icon {
      font-size: 1.2rem;
    }
    .sidebar-footer {
      padding: var(--spacing-4) var(--spacing-6);
      border-top: 1px solid rgba(255,255,255,0.1);
    }
    .user-info {
      margin-bottom: var(--spacing-3);
    }
    .user-name {
      display: block;
      font-weight: var(--font-weight-medium);
    }
    .user-role {
      display: block;
      font-size: var(--font-size-xs);
      opacity: 0.7;
    }
    .logout-btn {
      width: 100%;
      color: rgba(255,255,255,0.7);
    }
    .header-title {
      margin: 0;
      font-size: var(--font-size-lg);
      color: var(--color-primary-900);
    }
    .header-user {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
    }
  `],
})
export class AdminLayoutComponent {
    constructor(public authService: AuthService) { }

    onLogout(): void {
        this.authService.logout();
    }
}
