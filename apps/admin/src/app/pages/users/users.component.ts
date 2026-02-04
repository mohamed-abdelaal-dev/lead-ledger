import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface User {
    id: string;
    email: string;
    fullName: string;
    role: string;
    createdAt: string;
}

@Component({
    selector: 'app-users',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="page-header">
      <h1 class="page-title">User Management</h1>
      <button class="btn btn--accent" (click)="showCreateModal.set(true)">
        + Add User
      </button>
    </div>

    <div class="card">
      <div class="card__body" style="padding: 0">
        @if (isLoading()) {
          <div class="loading-state">Loading users...</div>
        } @else {
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (user of users(); track user.id) {
                  <tr>
                    <td>{{ user.fullName }}</td>
                    <td>{{ user.email }}</td>
                    <td>
                      <span class="badge" [class]="getRoleClass(user.role)">
                        {{ user.role }}
                      </span>
                    </td>
                    <td>{{ user.createdAt | date:'shortDate' }}</td>
                    <td>
                      <button 
                        class="btn btn--ghost btn--sm" 
                        (click)="deleteUser(user)"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>

    <!-- Create User Modal -->
    @if (showCreateModal()) {
      <div class="modal-overlay" (click)="showCreateModal.set(false)">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Create New User</h3>
            <button class="btn btn--ghost" (click)="showCreateModal.set(false)">×</button>
          </div>
          <form [formGroup]="form" (ngSubmit)="createUser()">
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" formControlName="fullName" class="form-input">
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" formControlName="email" class="form-input">
              </div>
              <div class="form-group">
                <label class="form-label">Password</label>
                <input type="password" formControlName="password" class="form-input">
              </div>
              <div class="form-group">
                <label class="form-label">Role</label>
                <select formControlName="role" class="form-input">
                  <option value="Admin">Admin</option>
                  <option value="Agent">Agent</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn--secondary" (click)="showCreateModal.set(false)">
                Cancel
              </button>
              <button type="submit" class="btn btn--accent" [disabled]="form.invalid || isSaving()">
                Create User
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
    styles: [`
    .loading-state {
      padding: var(--spacing-12);
      text-align: center;
      color: var(--color-text-muted);
    }
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: var(--color-overlay);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: var(--z-modal);
    }
    .modal {
      background: var(--color-surface);
      border-radius: var(--radius-xl);
      width: 100%;
      max-width: 450px;
      box-shadow: var(--shadow-xl);
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-4) var(--spacing-6);
      border-bottom: 1px solid var(--color-border);
    }
    .modal-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
    }
    .modal-body {
      padding: var(--spacing-6);
    }
    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: var(--spacing-2);
      padding: var(--spacing-4) var(--spacing-6);
      border-top: 1px solid var(--color-border);
    }
  `],
})
export class UsersComponent implements OnInit {
    private http = inject(HttpClient);
    private fb = inject(FormBuilder);

    users = signal<User[]>([]);
    isLoading = signal(false);
    showCreateModal = signal(false);
    isSaving = signal(false);

    form: FormGroup = this.fb.group({
        fullName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        role: ['Agent', Validators.required],
    });

    ngOnInit(): void {
        this.loadUsers();
    }

    loadUsers(): void {
        this.isLoading.set(true);
        this.http.get<User[]>(`${environment.apiUrl}/users`).subscribe({
            next: (users) => {
                this.users.set(users);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false),
        });
    }

    createUser(): void {
        if (this.form.invalid) return;

        this.isSaving.set(true);
        this.http.post(`${environment.apiUrl}/users`, this.form.value).subscribe({
            next: () => {
                this.showCreateModal.set(false);
                this.form.reset({ role: 'Agent' });
                this.isSaving.set(false);
                this.loadUsers();
            },
            error: () => this.isSaving.set(false),
        });
    }

    deleteUser(user: User): void {
        if (!confirm(`Delete user "${user.fullName}"?`)) return;

        this.http.delete(`${environment.apiUrl}/users/${user.id}`).subscribe({
            next: () => this.loadUsers(),
        });
    }

    getRoleClass(role: string): string {
        switch (role) {
            case 'Admin': return 'badge--disqualified';
            case 'Agent': return 'badge--qualified';
            default: return 'badge--new';
        }
    }
}
