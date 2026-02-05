import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthFacade, LeadFacade, Lead } from '@leadledger/data-access';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { Tag } from 'primeng/tag';
import { Select } from 'primeng/select';
import { Tooltip } from 'primeng/tooltip';

@Component({
  selector: 'app-leads-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    TableModule,
    Button,
    InputText,
    IconField,
    InputIcon,
    Tag,
    Select,
    Tooltip
  ],
  templateUrl: './leads-list.component.html',
  styleUrl: './leads-list.component.scss',
})
export class LeadsListComponent implements OnInit {
  private leadFacade = inject(LeadFacade);
  authService = inject(AuthFacade);

  leads = signal<Lead[]>([]);
  total = signal(0);
  isLoading = signal(false);

  first = 0;
  rows = 10;
  sortField = 'createdAt';
  sortOrder = -1;

  searchTerm = '';
  statusFilter = '';

  statusOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'New', value: 'New' },
    { label: 'Contacted', value: 'Contacted' },
    { label: 'Qualified', value: 'Qualified' },
    { label: 'Disqualified', value: 'Disqualified' }
  ];

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.loadLeads();
  }

  onLazyLoad(event: TableLazyLoadEvent): void {
    this.first = event.first || 0;
    this.rows = event.rows || 10;

    if (event.sortField) {
      this.sortField = event.sortField as string;
      this.sortOrder = event.sortOrder || -1;
    }

    this.loadLeads();
  }

  onSearch(): void {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.first = 0;
      this.loadLeads();
    }, 500);
  }

  onFilterChange(): void {
    this.first = 0;
    this.loadLeads();
  }

  loadLeads(): void {
    this.isLoading.set(true);

    const page = (this.first / this.rows) + 1;

    this.leadFacade.getAll({
      page,
      limit: this.rows,
      sortBy: this.sortField,
      sortOrder: this.sortOrder === 1 ? 'asc' : 'desc',
      search: this.searchTerm || undefined,
      status: this.statusFilter || undefined,
    }).subscribe({
      next: (res) => {
        this.leads.set(res.data);
        this.total.set(res.total);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  exportCsv(): void {
    console.warn('CSV export not available in local storage mode');
  }

  getSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | undefined {
    switch (status) {
      case 'New': return 'info';
      case 'Contacted': return 'warn';
      case 'Qualified': return 'success';
      case 'Disqualified': return 'danger';
      default: return 'secondary';
    }
  }
}
