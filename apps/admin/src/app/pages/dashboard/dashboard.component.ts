import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LeadFacade, Lead } from '@leadledger/data-access';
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

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink, Card, TableModule, Button, Tag],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
    private leadFacade = inject(LeadFacade);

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
        this.leadFacade.getStats().subscribe({
            next: (stats) => {
                this.stats.set(stats);
            },
        });
    }

    private loadRecentLeads(): void {
        this.leadFacade.getRecent(5).subscribe({
            next: (leads) => {
                this.recentLeads.set(leads);
            },
        });
    }
}
