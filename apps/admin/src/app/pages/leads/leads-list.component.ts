import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';

interface Lead {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    status: string;
    tags: string[];
    assignedToName: string | null;
    createdAt: string;
    updatedAt: string;
}

interface PaginatedResponse {
    data: Lead[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

@Component({
    selector: 'app-leads-list',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule],
    template: `
    <div class="page-header">
      <h1 class="page-title">Leads</h1>
      <div class="page-actions">
        @if (authService.hasRole(['Admin', 'Agent'])) {
          <button class="btn btn--secondary" (click)="exportCsv()">
            📥 Export CSV
          </button>
        }
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
      <input
        type="text"
        class="form-input search-input"
        placeholder="Search by name, email, phone..."
        [(ngModel)]="searchTerm"
        (input)="onSearch()"
      >
      <select class="form-input" [(ngModel)]="statusFilter" (change)="loadLeads()">
        <option value="">All Statuses</option>
        <option value="New">New</option>
        <option value="Contacted">Contacted</option>
        <option value="Qualified">Qualified</option>
        <option value="Disqualified">Disqualified</option>
      </select>
      <select class="form-input" [(ngModel)]="sortBy" (change)="loadLeads()">
        <option value="createdAt">Created Date</option>
        <option value="updatedAt">Updated Date</option>
        <option value="fullName">Name</option>
        <option value="status">Status</option>
      </select>
      <select class="form-input" [(ngModel)]="sortOrder" (change)="loadLeads()">
        <option value="desc">Newest First</option>
        <option value="asc">Oldest First</option>
      </select>
    </div>

    <!-- Leads Table -->
    <div class="card">
      <div class="card__body" style="padding: 0">
        @if (isLoading()) {
          <div class="loading-state">
            <span class="spinner"></span>
            Loading leads...
          </div>
        } @else if (leads().length === 0) {
          <div class="empty-state">
            <p>No leads found</p>
          </div>
        } @else {
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Tags</th>
                  <th>Assigned To</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (lead of leads(); track lead.id) {
                  <tr>
                    <td>
                      <a [routerLink]="['/leads', lead.id]" class="lead-link">
                        {{ lead.fullName }}
                      </a>
                    </td>
                    <td>{{ lead.email }}</td>
                    <td>{{ lead.phone }}</td>
                    <td>
                      <span class="badge badge--{{ lead.status.toLowerCase() }}">
                        {{ lead.status }}
                      </span>
                    </td>
                    <td>
                      @for (tag of lead.tags; track tag) {
                        <span class="tag">{{ tag }}</span>
                      }
                    </td>
                    <td>{{ lead.assignedToName || '-' }}</td>
                    <td>{{ lead.createdAt | date:'shortDate' }}</td>
                    <td>
                      <a [routerLink]="['/leads', lead.id]" class="btn btn--ghost btn--sm">
                        View
                      </a>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
      
      <!-- Pagination -->
      @if (totalPages() > 1) {
        <div class="card__footer">
          <div class="pagination">
            <button 
              class="btn btn--ghost btn--sm" 
              [disabled]="currentPage() === 1"
              (click)="goToPage(currentPage() - 1)"
            >
              ← Previous
            </button>
            <span class="pagination-info">
              Page {{ currentPage() }} of {{ totalPages() }} ({{ total() }} leads)
            </span>
            <button 
              class="btn btn--ghost btn--sm" 
              [disabled]="currentPage() >= totalPages()"
              (click)="goToPage(currentPage() + 1)"
            >
              Next →
            </button>
          </div>
        </div>
      }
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
    .loading-state, .empty-state {
      padding: var(--spacing-12);
      text-align: center;
      color: var(--color-text-muted);
    }
    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-3);
    }
    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-4);
    }
    .pagination-info {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
    }
    .page-actions {
      display: flex;
      gap: var(--spacing-2);
    }
  `],
})
export class LeadsListComponent implements OnInit {
    private http = inject(HttpClient);
    authService = inject(AuthService);

    leads = signal<Lead[]>([]);
    total = signal(0);
    currentPage = signal(1);
    totalPages = signal(1);
    isLoading = signal(false);

    searchTerm = '';
    statusFilter = '';
    sortBy = 'createdAt';
    sortOrder = 'desc';

    private searchTimeout: ReturnType<typeof setTimeout> | null = null;

    ngOnInit(): void {
        this.loadLeads();
    }

    onSearch(): void {
        // Debounce search
        if (this.searchTimeout) clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.currentPage.set(1);
            this.loadLeads();
        }, 300);
    }

    loadLeads(): void {
        this.isLoading.set(true);

        const params = new URLSearchParams({
            page: this.currentPage().toString(),
            limit: '20',
            sortBy: this.sortBy,
            sortOrder: this.sortOrder,
        });

        if (this.searchTerm) params.set('search', this.searchTerm);
        if (this.statusFilter) params.set('status', this.statusFilter);

        this.http.get<PaginatedResponse>(`${environment.apiUrl}/leads?${params}`).subscribe({
            next: (res) => {
                this.leads.set(res.data);
                this.total.set(res.total);
                this.totalPages.set(res.totalPages);
                this.isLoading.set(false);
            },
            error: () => {
                this.isLoading.set(false);
            },
        });
    }

    goToPage(page: number): void {
        this.currentPage.set(page);
        this.loadLeads();
    }

    exportCsv(): void {
        const params = new URLSearchParams();
        if (this.searchTerm) params.set('search', this.searchTerm);
        if (this.statusFilter) params.set('status', this.statusFilter);

        window.open(`${environment.apiUrl}/leads/export?${params}`, '_blank');
    }
}
