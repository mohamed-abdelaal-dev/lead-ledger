import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

// Seed data embedded directly
const SEED_DATA = {
    leads: [
        {
            id: "1",
            fullName: "John Smith",
            email: "john.smith@example.com",
            phone: "+1-555-123-4567",
            notes: "Interested in premium package",
            consent: true,
            status: "New",
            tags: ["premium", "website"],
            assignedTo: "1",
            assignedToName: "Admin User",
            createdAt: "2026-01-15T10:30:00Z",
            updatedAt: "2026-01-15T10:30:00Z"
        },
        {
            id: "2",
            fullName: "Sarah Johnson",
            email: "sarah.j@company.com",
            phone: "+1-555-234-5678",
            notes: "Follow up next week",
            consent: true,
            status: "Contacted",
            tags: ["follow-up"],
            assignedTo: "2",
            assignedToName: "Agent User",
            createdAt: "2026-01-14T14:20:00Z",
            updatedAt: "2026-01-16T09:00:00Z"
        },
        {
            id: "3",
            fullName: "Michael Brown",
            email: "m.brown@email.org",
            phone: "+1-555-345-6789",
            notes: "Budget approved",
            consent: true,
            status: "Qualified",
            tags: ["hot-lead", "enterprise"],
            assignedTo: "1",
            assignedToName: "Admin User",
            createdAt: "2026-01-10T08:45:00Z",
            updatedAt: "2026-01-18T11:30:00Z"
        },
        {
            id: "4",
            fullName: "Emily Davis",
            email: "emily.d@test.com",
            phone: "+1-555-456-7890",
            notes: "Not interested at this time",
            consent: true,
            status: "Disqualified",
            tags: [],
            assignedTo: null,
            assignedToName: null,
            createdAt: "2026-01-08T16:00:00Z",
            updatedAt: "2026-01-12T10:15:00Z"
        },
        {
            id: "5",
            fullName: "David Wilson",
            email: "d.wilson@corp.net",
            phone: "+1-555-567-8901",
            notes: null,
            consent: true,
            status: "New",
            tags: ["referral"],
            assignedTo: null,
            assignedToName: null,
            createdAt: "2026-01-20T12:00:00Z",
            updatedAt: "2026-01-20T12:00:00Z"
        }
    ],
    users: [
        {
            id: "1",
            email: "admin@leadledger.com",
            password: "admin123",
            fullName: "Admin User",
            role: "Admin",
            createdAt: "2026-01-01T00:00:00Z",
            updatedAt: "2026-01-01T00:00:00Z"
        },
        {
            id: "2",
            email: "agent@leadledger.com",
            password: "agent123",
            fullName: "Agent User",
            role: "Agent",
            createdAt: "2026-01-02T00:00:00Z",
            updatedAt: "2026-01-02T00:00:00Z"
        },
        {
            id: "3",
            email: "viewer@leadledger.com",
            password: "viewer123",
            fullName: "Viewer User",
            role: "Viewer",
            createdAt: "2026-01-03T00:00:00Z",
            updatedAt: "2026-01-03T00:00:00Z"
        }
    ],
    auditLogs: [
        {
            id: "1",
            leadId: "1",
            leadName: "John Smith",
            userId: "1",
            userName: "Admin User",
            action: "CREATE",
            previousValue: null,
            newValue: { fullName: "John Smith", status: "New" },
            createdAt: "2026-01-15T10:30:00Z"
        },
        {
            id: "2",
            leadId: "2",
            leadName: "Sarah Johnson",
            userId: "2",
            userName: "Agent User",
            action: "UPDATE",
            previousValue: { status: "New" },
            newValue: { status: "Contacted" },
            createdAt: "2026-01-16T09:00:00Z"
        },
        {
            id: "3",
            leadId: "3",
            leadName: "Michael Brown",
            userId: "1",
            userName: "Admin User",
            action: "UPDATE",
            previousValue: { status: "Contacted" },
            newValue: { status: "Qualified" },
            createdAt: "2026-01-18T11:30:00Z"
        }
    ]
};

export interface DbSchema {
    leads: unknown[];
    users: unknown[];
    auditLogs: unknown[];
}

@Injectable({ providedIn: 'root' })
export class LocalStorageAdapter {
    private readonly STORAGE_KEY = 'leadledger_db';
    private readonly SIMULATED_DELAY = 100;

    constructor() {
        this.initializeIfEmpty();
    }

    private initializeIfEmpty(): void {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(SEED_DATA));
        }
    }

    private getDb(): DbSchema {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : { leads: [], users: [], auditLogs: [] };
    }

    private saveDb(db: DbSchema): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(db));
    }

    getAll<T>(collection: keyof DbSchema): Observable<T[]> {
        const db = this.getDb();
        return of(db[collection] as T[]).pipe(delay(this.SIMULATED_DELAY));
    }

    getById<T extends { id: string }>(collection: keyof DbSchema, id: string): Observable<T | null> {
        const db = this.getDb();
        const items = db[collection] as T[];
        const item = items.find(i => i.id === id) || null;
        return of(item).pipe(delay(this.SIMULATED_DELAY));
    }

    create<T extends { id?: string }>(collection: keyof DbSchema, data: T): Observable<T> {
        const db = this.getDb();
        const items = db[collection] as T[];

        const newItem = {
            ...data,
            id: data.id || this.generateId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        } as T;

        items.push(newItem);
        db[collection] = items;
        this.saveDb(db);

        return of(newItem).pipe(delay(this.SIMULATED_DELAY));
    }

    update<T extends { id: string }>(collection: keyof DbSchema, id: string, data: Partial<T>): Observable<T> {
        const db = this.getDb();
        const items = db[collection] as T[];
        const index = items.findIndex(i => i.id === id);

        if (index === -1) {
            return throwError(() => new Error(`Item with id ${id} not found`));
        }

        const updatedItem = {
            ...items[index],
            ...data,
            updatedAt: new Date().toISOString(),
        } as T;

        items[index] = updatedItem;
        db[collection] = items;
        this.saveDb(db);

        return of(updatedItem).pipe(delay(this.SIMULATED_DELAY));
    }

    delete(collection: keyof DbSchema, id: string): Observable<void> {
        const db = this.getDb();
        const items = db[collection] as { id: string }[];
        const index = items.findIndex(i => i.id === id);

        if (index === -1) {
            return throwError(() => new Error(`Item with id ${id} not found`));
        }

        items.splice(index, 1);
        db[collection] = items;
        this.saveDb(db);

        return of(void 0).pipe(delay(this.SIMULATED_DELAY));
    }

    query<T>(
        collection: keyof DbSchema,
        filter: (item: T) => boolean
    ): Observable<T[]> {
        const db = this.getDb();
        const items = db[collection] as T[];
        return of(items.filter(filter)).pipe(delay(this.SIMULATED_DELAY));
    }

    private generateId(): string {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    }

    reset(): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(SEED_DATA));
    }
}
