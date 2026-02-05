import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuditFacade, AuditLog } from '@leadledger/data-access';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Select } from 'primeng/select';
import { Button } from 'primeng/button';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, Tag, Select, Button],
  templateUrl: './audit-log.component.html',
  styleUrl: './audit-log.component.scss',
})
export class AuditLogComponent implements OnInit {
  private auditFacade = inject(AuditFacade);

  logs = signal<AuditLog[]>([]);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(false);
  actionFilter = '';

  actionOptions = [
    { label: 'All Actions', value: '' },
    { label: 'Create', value: 'CREATE' },
    { label: 'Update', value: 'UPDATE' },
    { label: 'Delete', value: 'DELETE' }
  ];

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    this.isLoading.set(true);

    this.auditFacade.getAll({
      page: this.currentPage(),
      limit: 20,
      action: this.actionFilter || undefined,
    }).subscribe({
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

  getSeverity(action: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | undefined {
    switch (action) {
      case 'CREATE': return 'success';
      case 'UPDATE': return 'info';
      case 'DELETE': return 'danger';
      default: return 'secondary';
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
