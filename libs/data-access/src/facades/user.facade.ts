import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { LocalStorageAdapter } from '../adapters/local-storage.adapter';

export interface User {
    id: string;
    email: string;
    password?: string;
    fullName: string;
    role: 'Admin' | 'Agent' | 'Viewer';
    createdAt: string;
    updatedAt: string;
}

export interface CreateUserDto {
    email: string;
    password: string;
    fullName: string;
    role: User['role'];
}

export interface UpdateUserDto {
    fullName?: string;
    role?: User['role'];
    password?: string;
}

@Injectable({ providedIn: 'root' })
export class UserFacade {
    private adapter = inject(LocalStorageAdapter);

    getAll(): Observable<User[]> {
        return this.adapter.getAll<User>('users').pipe(
            map(users => users.map(u => this.sanitize(u)))
        );
    }

    getById(id: string): Observable<User | null> {
        return this.adapter.getById<User>('users', id).pipe(
            map(u => u ? this.sanitize(u) : null)
        );
    }

    create(dto: CreateUserDto): Observable<User> {
        return this.adapter.create<User>('users', dto as User).pipe(
            map(u => this.sanitize(u))
        );
    }

    update(id: string, dto: UpdateUserDto): Observable<User> {
        return this.adapter.update<User>('users', id, dto).pipe(
            map(u => this.sanitize(u))
        );
    }

    delete(id: string): Observable<void> {
        return this.adapter.delete('users', id);
    }

    private sanitize(user: User): User {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...safe } = user;
        return safe as User;
    }
}
