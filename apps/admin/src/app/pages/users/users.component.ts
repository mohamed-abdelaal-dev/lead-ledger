import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';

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
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    Button,
    Dialog,
    InputText,
    Select,
    Tag
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  users = signal<User[]>([]);
  isLoading = signal(false);
  showCreateModal = signal(false);
  isSaving = signal(false);

  roleOptions = [
    { label: 'Admin', value: 'Admin' },
    { label: 'Agent', value: 'Agent' },
    { label: 'Viewer', value: 'Viewer' }
  ];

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

  openCreateModal(): void {
    this.showCreateModal.set(true);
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

  getSeverity(role: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | undefined {
    switch (role) {
      case 'Admin': return 'danger';
      case 'Agent': return 'success';
      case 'Viewer': return 'info';
      default: return 'secondary';
    }
  }
}
