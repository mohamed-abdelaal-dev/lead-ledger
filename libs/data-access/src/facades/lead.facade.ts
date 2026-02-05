import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { LocalStorageAdapter } from '../adapters/local-storage.adapter';

export interface Lead {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    notes: string | null;
    consent: boolean;
    status: 'New' | 'Contacted' | 'Qualified' | 'Disqualified';
    tags: string[];
    assignedTo: string | null;
    assignedToName: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateLeadDto {
    fullName: string;
    email: string;
    phone: string;
    notes?: string;
    consent: boolean;
    honeypot?: string;
}

export interface UpdateLeadDto {
    fullName?: string;
    email?: string;
    phone?: string;
    notes?: string;
    status?: Lead['status'];
    tags?: string[];
    assignedTo?: string | null;
}

export interface LeadFilter {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

@Injectable({ providedIn: 'root' })
export class LeadFacade {
    private adapter = inject(LocalStorageAdapter);

    getAll(filter?: LeadFilter): Observable<PaginatedResponse<Lead>> {
        return this.adapter.getAll<Lead>('leads').pipe(
            map(leads => {
                let filtered = [...leads];

                // Search filter
                if (filter?.search) {
                    const search = filter.search.toLowerCase();
                    filtered = filtered.filter(
                        l =>
                            l.fullName.toLowerCase().includes(search) ||
                            l.email.toLowerCase().includes(search) ||
                            l.phone.includes(search)
                    );
                }

                // Status filter
                if (filter?.status) {
                    filtered = filtered.filter(l => l.status === filter.status);
                }

                // Sorting
                const sortBy = (filter?.sortBy || 'createdAt') as keyof Lead;
                const sortOrder = filter?.sortOrder || 'desc';
                filtered.sort((a, b) => {
                    const aVal = String(a[sortBy] ?? '');
                    const bVal = String(b[sortBy] ?? '');
                    const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
                    return sortOrder === 'desc' ? -cmp : cmp;
                });

                // Pagination
                const page = filter?.page || 1;
                const limit = filter?.limit || 10;
                const start = (page - 1) * limit;
                const paged = filtered.slice(start, start + limit);

                return {
                    data: paged,
                    total: filtered.length,
                    page,
                    limit,
                    totalPages: Math.ceil(filtered.length / limit),
                };
            })
        );
    }

    getById(id: string): Observable<Lead | null> {
        return this.adapter.getById<Lead>('leads', id);
    }

    create(dto: CreateLeadDto): Observable<Lead> {
        // Check honeypot (spam protection)
        if (dto.honeypot) {
            return new Observable(subscriber => {
                setTimeout(() => {
                    subscriber.next({} as Lead);
                    subscriber.complete();
                }, 1000);
            });
        }

        const lead: Partial<Lead> = {
            fullName: dto.fullName,
            email: dto.email,
            phone: dto.phone,
            notes: dto.notes || null,
            consent: dto.consent,
            status: 'New',
            tags: [],
            assignedTo: null,
            assignedToName: null,
        };
        return this.adapter.create<Lead>('leads', lead as Lead);
    }

    update(id: string, dto: UpdateLeadDto): Observable<Lead> {
        return this.adapter.update<Lead>('leads', id, dto);
    }

    delete(id: string): Observable<void> {
        return this.adapter.delete('leads', id);
    }

    getStats(): Observable<{ total: number; new: number; contacted: number; qualified: number; disqualified: number }> {
        return this.adapter.getAll<Lead>('leads').pipe(
            map(leads => ({
                total: leads.length,
                new: leads.filter(l => l.status === 'New').length,
                contacted: leads.filter(l => l.status === 'Contacted').length,
                qualified: leads.filter(l => l.status === 'Qualified').length,
                disqualified: leads.filter(l => l.status === 'Disqualified').length,
            }))
        );
    }

    getRecent(limit: number = 5): Observable<Lead[]> {
        return this.adapter.getAll<Lead>('leads').pipe(
            map(leads =>
                leads
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, limit)
            )
        );
    }
}
