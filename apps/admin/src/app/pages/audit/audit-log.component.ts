import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface AuditLog {
    id: string;
    leadId: string;
    leadName: string;
    userId: string;
    userName: string;
    action: string;
    previousValue: Record<string, unknown> | null;
    newValue: Record<string, unknown> | null;
    createdAt: string;
}

@Component({
    selector: 'app-audit-log',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="page-header">
      <h1 class="page-title">Audit Log</h1>
    </div>

    <div class="filters-bar">
      <select class="form-input" [(ngModel)]="actionFilter" (change)="loadLogs()">
        <option value="">All Actions</option>
        <option value="CREATE">Create</option>
        <option value="UPDATE">Update</option>
        <option value="DELETE">Delete</option>
      </select>
    </div>

    <div class="card">
      <div class="card__body" style="padding: 0">
        @if (isLoading()) {
          <div class="loading-state">Loading audit logs...</div>
        } @else if (logs().length === 0) {
          <div class="empty-state">No audit logs found</div>
        } @else {
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Lead</th>
                  <th>Changes</th>
                </tr>
              </thead>
              <tbody>
                @for (log of logs(); track log.id) {
                  <tr>
                    <td>{{ log.createdAt | date:'short' }}</td>
                    <td>{{ log.userName }}</td>
                    <td>
                      <span class="badge" [class]="getActionClass(log.action)">
                        {{ log.action }}
                      </span>
                    </td>
                    <td>{{ log.leadName }}</td>
                    <td class="changes-cell">
                      @if (log.action === 'DELETE') {
                        <span class="text-muted">Lead deleted</span>
                      } @else if (log.action === 'CREATE') {
                        <span class="text-muted">Lead created</span>
                      } @else {
                        <button class="btn btn--ghost btn--sm" (click)="toggleChanges(log.id)">
                          {{ expandedLog() === log.id ? 'Hide' : 'View' }} Changes
                        </button>
                        @if (expandedLog() === log.id) {
                          <pre class="changes-pre">{{ formatChanges(log) }}</pre>
                        }
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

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
            <span class="pagination-info">Page {{ currentPage() }} of {{ totalPages() }}</span>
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
    .loading-state, .empty-state {
      padding: var(--spacing-12);
      text-align: center;
      color: var(--color-text-muted);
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
    .text-muted {
      color: var(--color-text-muted);
      font-style: italic;
    }
    .changes-cell {
      max-width: 300px;
    }
    .changes-pre {
      margin-top: var(--spacing-2);
      padding: var(--spacing-2);
      background: var(--color-secondary-100);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      white-space: pre-wrap;
      word-break: break-word;
    }
  `],
})
export class AuditLogComponent implements OnInit {
    private http = inject(HttpClient);

    logs = signal<AuditLog[]>([]);
    currentPage = signal(1);
    totalPages = signal(1);
    isLoading = signal(false);
    expandedLog = signal<string | null>(null);
    actionFilter = '';

    ngOnInit(): void {
        this.loadLogs();
    }

    loadLogs(): void {
        this.isLoading.set(true);
        const params = new URLSearchParams({
            page: this.currentPage().toString(),
            limit: '20',
        });
        if (this.actionFilter) params.set('action', this.actionFilter);

        this.http.get<{ data: AuditLog[]; totalPages: number }>(
            `${environment.apiUrl}/audit?${params}`
        ).subscribe({
            next: (res) => {
                this.logs.set(res.data);
                this.totalPages.set(res.totalPages);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false),
        });
    }

    goToPage(page: number): void {
        this.currentPage.set(page);
        this.loadLogs();
    }

    toggleChanges(logId: string): void {
        this.expandedLog.set(this.expandedLog() === logId ? null : logId);
    }

    getActionClass(action: string): string {
        switch (action) {
            case 'CREATE': return 'badge--qualified';
            case 'UPDATE': return 'badge--contacted';
            case 'DELETE': return 'badge--disqualified';
            default: return 'badge--new';
        }
    }

    formatChanges(log: AuditLog): string {
        if (!log.previousValue || !log.newValue) return '';

        const changes: string[] = [];
        const prev = log.previousValue as Record<string, unknown>;
        const next = log.newValue as Record<string, unknown>;

        for (const key of Object.keys(next)) {
            if (JSON.stringify(prev[key]) !== JSON.stringify(next[key])) {
                changes.push(`${key}: "${prev[key] || ''}" → "${next[key] || ''}"`);
            }
        }

        return changes.join('\n');
    }
}
