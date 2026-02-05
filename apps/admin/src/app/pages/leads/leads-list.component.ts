import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { Tag } from 'primeng/tag';
import { Select } from 'primeng/select';
import { Tooltip } from 'primeng/tooltip';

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
  private http = inject(HttpClient);
  authService = inject(AuthService);

  leads = signal<Lead[]>([]);
  total = signal(0);
  isLoading = signal(false);

  // State for Lazy Load
  first = 0;
  rows = 10;
  sortField = 'createdAt';
  sortOrder = -1; // -1 for desc

  // Filters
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
    // Initial load handled by table's onLazyLoad or default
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
      this.first = 0; // Reset to first page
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

    const params = new URLSearchParams({
      page: page.toString(),
      limit: this.rows.toString(),
      sortBy: this.sortField,
      sortOrder: this.sortOrder === 1 ? 'asc' : 'desc',
    });

    if (this.searchTerm) params.set('search', this.searchTerm);
    if (this.statusFilter) params.set('status', this.statusFilter);

    this.http.get<PaginatedResponse>(`${environment.apiUrl}/leads?${params}`).subscribe({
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
    const params = new URLSearchParams();
    if (this.searchTerm) params.set('search', this.searchTerm);
    if (this.statusFilter) params.set('status', this.statusFilter);

    window.open(`${environment.apiUrl}/leads/export?${params}`, '_blank');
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
