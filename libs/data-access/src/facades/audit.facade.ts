import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { LocalStorageAdapter } from '../adapters/local-storage.adapter';

export interface AuditLog {
    id: string;
    leadId: string;
    leadName: string;
    userId: string;
    userName: string;
    action: 'CREATE' | 'UPDATE' | 'DELETE';
    previousValue: Record<string, unknown> | null;
    newValue: Record<string, unknown> | null;
    createdAt: string;
}

export interface AuditFilter {
    action?: string;
    page?: number;
    limit?: number;
}

export interface PaginatedAuditResponse {
    data: AuditLog[];
    totalPages: number;
}

@Injectable({ providedIn: 'root' })
export class AuditFacade {
    private adapter = inject(LocalStorageAdapter);

    getAll(filter?: AuditFilter): Observable<PaginatedAuditResponse> {
        return this.adapter.getAll<AuditLog>('auditLogs').pipe(
            map(logs => {
                let filtered = [...logs];

                if (filter?.action) {
                    filtered = filtered.filter(l => l.action === filter.action);
                }

                filtered.sort((a, b) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );

                const page = filter?.page || 1;
                const limit = filter?.limit || 20;
                const start = (page - 1) * limit;
                const paged = filtered.slice(start, start + limit);

                return {
                    data: paged,
                    totalPages: Math.ceil(filtered.length / limit),
                };
            })
        );
    }

    create(log: Omit<AuditLog, 'id' | 'createdAt'>): Observable<AuditLog> {
        return this.adapter.create<AuditLog>('auditLogs', log as AuditLog);
    }
}
