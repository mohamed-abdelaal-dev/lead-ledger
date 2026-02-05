import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Card } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';

interface Stats {
    total: number;
    new: number;
    contacted: number;
    qualified: number;
    disqualified: number;
}

interface Lead {
    id: string;
    fullName: string;
    email: string;
    status: string;
    createdAt: string;
}

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink, Card, TableModule, Button, Tag],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
    private http = inject(HttpClient);

    stats = signal<Stats>({ total: 0, new: 0, contacted: 0, qualified: 0, disqualified: 0 });
    recentLeads = signal<Lead[]>([]);

    ngOnInit(): void {
        this.loadStats();
        this.loadRecentLeads();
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

    private loadStats(): void {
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
        this.http.get<{ data: Lead[] }>(
            `${environment.apiUrl}/leads?limit=5&sortBy=createdAt&sortOrder=desc`
        ).subscribe({
            next: (res) => {
                this.recentLeads.set(res.data);
            },
        });
    }
}
