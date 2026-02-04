import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

interface User {
    id: string;
    email: string;
    fullName: string;
    role: 'Admin' | 'Agent' | 'Viewer';
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly STORAGE_KEY = 'leadledger_auth';

    // Signal-based state
    private authState = signal<AuthState>(this.loadFromStorage());

    // Computed values
    readonly user = computed(() => this.authState().user);
    readonly isAuthenticated = computed(() => this.authState().isAuthenticated);
    readonly accessToken = computed(() => this.authState().accessToken);
    readonly userRole = computed(() => this.authState().user?.role || null);

    constructor(
        private http: HttpClient,
        private router: Router,
    ) { }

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

    async login(email: string, password: string): Promise<void> {
        const response = await this.http.post<{
            accessToken: string;
            refreshToken: string;
            user: User;
        }>(`${environment.apiUrl}/auth/login`, { email, password }).toPromise();

        if (response) {
            const newState: AuthState = {
                user: response.user,
                accessToken: response.accessToken,
                refreshToken: response.refreshToken,
                isAuthenticated: true,
            };
            this.authState.set(newState);
            this.saveToStorage(newState);
        }
    }

    async refreshTokens(): Promise<boolean> {
        const currentState = this.authState();
        if (!currentState.refreshToken) return false;

        try {
            const response = await this.http.post<{
                accessToken: string;
                refreshToken: string;
            }>(`${environment.apiUrl}/auth/refresh`, {
                refreshToken: currentState.refreshToken,
            }).toPromise();

            if (response) {
                const newState: AuthState = {
                    ...currentState,
                    accessToken: response.accessToken,
                    refreshToken: response.refreshToken,
                };
                this.authState.set(newState);
                this.saveToStorage(newState);
                return true;
            }
        } catch {
            this.logout();
        }
        return false;
    }

    logout(): void {
        const state = this.authState();
        if (state.refreshToken) {
            this.http.post(`${environment.apiUrl}/auth/logout`, {
                refreshToken: state.refreshToken,
            }).subscribe();
        }

        localStorage.removeItem(this.STORAGE_KEY);
        this.authState.set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
        this.router.navigate(['/login']);
    }

    hasRole(roles: string[]): boolean {
        const role = this.userRole();
        return role ? roles.includes(role) : false;
    }
}
