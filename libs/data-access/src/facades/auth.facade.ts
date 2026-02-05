import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, map } from 'rxjs';
import { LocalStorageAdapter } from '../adapters/local-storage.adapter';

interface User {
    id: string;
    email: string;
    password?: string;
    fullName: string;
    role: 'Admin' | 'Agent' | 'Viewer';
}

interface AuthState {
    user: Omit<User, 'password'> | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthFacade {
    private readonly STORAGE_KEY = 'leadledger_auth';
    private adapter = inject(LocalStorageAdapter);
    private router = inject(Router);

    private authState = signal<AuthState>(this.loadFromStorage());

    readonly user = computed(() => this.authState().user);
    readonly isAuthenticated = computed(() => this.authState().isAuthenticated);
    readonly accessToken = computed(() => this.authState().accessToken);
    readonly userRole = computed(() => this.authState().user?.role || null);

    private loadFromStorage(): AuthState {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch {
                localStorage.removeItem(this.STORAGE_KEY);
            }
        }
        return { user: null, accessToken: null, refreshToken: null, isAuthenticated: false };
    }

    private saveToStorage(state: AuthState): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    }

    login(email: string, password: string): Observable<void> {
        return this.adapter.getAll<User>('users').pipe(
            map(users => {
                const user = users.find(u => u.email === email && u.password === password);

                if (!user) {
                    throw new Error('Invalid email or password');
                }

                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { password: _, ...safeUser } = user;

                const newState: AuthState = {
                    user: safeUser,
                    accessToken: 'mock-access-token-' + Date.now(),
                    refreshToken: 'mock-refresh-token-' + Date.now(),
                    isAuthenticated: true,
                };

                this.authState.set(newState);
                this.saveToStorage(newState);
            })
        );
    }

    logout(): void {
        localStorage.removeItem(this.STORAGE_KEY);
        this.authState.set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false
        });
        this.router.navigate(['/login']);
    }

    refreshTokens(): Observable<boolean> {
        const currentState = this.authState();
        if (currentState.refreshToken) {
            const newState: AuthState = {
                ...currentState,
                accessToken: 'mock-access-token-' + Date.now(),
                refreshToken: 'mock-refresh-token-' + Date.now(),
            };
            this.authState.set(newState);
            this.saveToStorage(newState);
            return of(true);
        }
        return of(false);
    }

    hasRole(roles: string[]): boolean {
        const role = this.userRole();
        return role ? roles.includes(role) : false;
    }
}
