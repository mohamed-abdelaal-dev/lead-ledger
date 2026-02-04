import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface Stats {
    total: number;
    new: number;
    contacted: number;
    qualified: number;
    disqualified: number;
}

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="page-header">
      <h1 class="page-title">Dashboard</h1>
      <a routerLink="/leads" class="btn btn--accent">View All Leads</a>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-card__value">{{ stats().total }}</div>
        <div class="stat-card__label">Total Leads</div>
      </div>
      <div class="stat-card" style="border-color: var(--color-info)">
        <div class="stat-card__value">{{ stats().new }}</div>
        <div class="stat-card__label">New</div>
      </div>
      <div class="stat-card" style="border-color: var(--color-warning)">
        <div class="stat-card__value">{{ stats().contacted }}</div>
        <div class="stat-card__label">Contacted</div>
      </div>
      <div class="stat-card" style="border-color: var(--color-success)">
        <div class="stat-card__value">{{ stats().qualified }}</div>
        <div class="stat-card__label">Qualified</div>
      </div>
    </div>

    <div class="card">
      <div class="card__header">
        <h3 class="card__title">Recent Leads</h3>
      </div>
      <div class="card__body">
        @if (recentLeads().length === 0) {
          <p class="text-muted">No leads yet. Submit some through the public website!</p>
        } @else {
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                @for (lead of recentLeads(); track lead.id) {
                  <tr>
                    <td>
                      <a [routerLink]="['/leads', lead.id]" class="lead-link">
                        {{ lead.fullName }}
                      </a>
                    </td>
                    <td>{{ lead.email }}</td>
                    <td>
                      <span class="badge badge--{{ lead.status.toLowerCase() }}">
                        {{ lead.status }}
                      </span>
                    </td>
                    <td>{{ lead.createdAt | date:'short' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
    styles: [`
    .lead-link {
      color: var(--color-primary);
      font-weight: var(--font-weight-medium);
    }
    .lead-link:hover {
      color: var(--color-accent);
    }
    .text-muted {
      color: var(--color-text-muted);
      text-align: center;
      padding: var(--spacing-8);
    }
  `],
})
export class DashboardComponent implements OnInit {
    private http = inject(HttpClient);

    stats = signal<Stats>({ total: 0, new: 0, contacted: 0, qualified: 0, disqualified: 0 });
    recentLeads = signal<Array<{ id: string; fullName: string; email: string; status: string; createdAt: string }>>([]);

    ngOnInit(): void {
        this.loadStats();
        this.loadRecentLeads();
    }

    private loadStats(): void {
        // Fetch all leads and calculate stats
        this.http.get<{ data: Array<{ status: string }>; total: number }>(
            `${environment.apiUrl}/leads?limit=1000`
        ).subscribe({
            next: (res) => {
                const leads = res.data;
                this.stats.set({
                    total: res.total,
                    new: leads.filter(l => l.status === 'New').length,
                    contacted: leads.filter(l => l.status === 'Contacted').length,
                    qualified: leads.filter(l => l.status === 'Qualified').length,
                    disqualified: leads.filter(l => l.status === 'Disqualified').length,
                });
            },
        });
    }

    private loadRecentLeads(): void {
        this.http.get<{ data: Array<{ id: string; fullName: string; email: string; status: string; createdAt: string }> }>(
            `${environment.apiUrl}/leads?limit=5&sortBy=createdAt&sortOrder=desc`
        ).subscribe({
            next: (res) => {
                this.recentLeads.set(res.data);
            },
        });
    }
}
