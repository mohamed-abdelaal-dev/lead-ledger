import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';

interface Lead {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    notes: string | null;
    consent: boolean;
    status: string;
    tags: string[];
    assignedTo: string | null;
    assignedToName: string | null;
    createdAt: string;
    updatedAt: string;
}

interface User {
    id: string;
    fullName: string;
    email: string;
}

const STATUSES = ['New', 'Contacted', 'Qualified', 'Disqualified'];

@Component({
    selector: 'app-lead-detail',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    template: `
    <div class="page-header">
      <div class="page-header-left">
        <a routerLink="/leads" class="back-link">← Back to Leads</a>
        <h1 class="page-title">Lead Details</h1>
      </div>
      @if (authService.hasRole(['Admin'])) {
        <button class="btn btn--danger" (click)="deleteLead()">Delete Lead</button>
      }
    </div>

    @if (isLoading()) {
      <div class="loading-state">Loading...</div>
    } @else if (lead()) {
      <div class="detail-grid">
        <!-- Lead Info Card -->
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">Contact Information</h3>
          </div>
          <div class="card__body">
            <dl class="detail-list">
              <div class="detail-item">
                <dt>Full Name</dt>
                <dd>{{ lead()!.fullName }}</dd>
              </div>
              <div class="detail-item">
                <dt>Email</dt>
                <dd><a href="mailto:{{ lead()!.email }}">{{ lead()!.email }}</a></dd>
              </div>
              <div class="detail-item">
                <dt>Phone</dt>
                <dd><a href="tel:{{ lead()!.phone }}">{{ lead()!.phone }}</a></dd>
              </div>
              <div class="detail-item">
                <dt>Notes</dt>
                <dd>{{ lead()!.notes || 'No notes' }}</dd>
              </div>
              <div class="detail-item">
                <dt>Consent Given</dt>
                <dd>{{ lead()!.consent ? 'Yes' : 'No' }}</dd>
              </div>
              <div class="detail-item">
                <dt>Created</dt>
                <dd>{{ lead()!.createdAt | date:'medium' }}</dd>
              </div>
              <div class="detail-item">
                <dt>Last Updated</dt>
                <dd>{{ lead()!.updatedAt | date:'medium' }}</dd>
              </div>
            </dl>
          </div>
        </div>

        <!-- Status & Assignment Card -->
        @if (authService.hasRole(['Admin', 'Agent'])) {
          <div class="card">
            <div class="card__header">
              <h3 class="card__title">Status & Assignment</h3>
            </div>
            <div class="card__body">
              <form [formGroup]="form" (ngSubmit)="updateLead()">
                <div class="form-group">
                  <label class="form-label">Status</label>
                  <div class="status-buttons">
                    @for (status of statuses; track status) {
                      <button
                        type="button"
                        class="status-btn"
                        [class.active]="form.get('status')?.value === status"
                        [class]="'status-btn--' + status.toLowerCase()"
                        (click)="form.get('status')?.setValue(status)"
                      >
                        {{ status }}
                      </button>
                    }
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Assigned To</label>
                  <select formControlName="assignedTo" class="form-input">
                    <option [ngValue]="null">Unassigned</option>
                    @for (user of assignees(); track user.id) {
                      <option [value]="user.id">{{ user.fullName }}</option>
                    }
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label">Tags (comma separated)</label>
                  <input type="text" formControlName="tagsInput" class="form-input" placeholder="hot, urgent, vip">
                </div>

                <div class="form-group">
                  <label class="form-label">Notes</label>
                  <textarea formControlName="notes" class="form-input" rows="3"></textarea>
                </div>

                <button type="submit" class="btn btn--accent" [disabled]="isSaving()">
                  @if (isSaving()) {
                    <span class="spinner"></span> Saving...
                  } @else {
                    Save Changes
                  }
                </button>
              </form>
            </div>
          </div>
        }
      </div>
    }
  `,
    styles: [`
    .page-header-left {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
    }
    .back-link {
      font-size: var(--font-size-sm);
      color: var(--color-text-secondary);
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--spacing-6);
    }
    @media (max-width: 900px) {
      .detail-grid {
        grid-template-columns: 1fr;
      }
    }
    .detail-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-4);
    }
    .detail-item {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-1);
    }
    .detail-item dt {
      font-size: var(--font-size-xs);
      color: var(--color-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .detail-item dd {
      margin: 0;
      color: var(--color-text);
    }
    .status-buttons {
      display: flex;
      gap: var(--spacing-2);
      flex-wrap: wrap;
    }
    .status-btn {
      padding: var(--spacing-2) var(--spacing-4);
      border: 2px solid var(--color-border);
      background: transparent;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .status-btn.active {
      border-color: currentColor;
      font-weight: var(--font-weight-semibold);
    }
    .status-btn--new { color: var(--color-info); }
    .status-btn--contacted { color: var(--color-warning); }
    .status-btn--qualified { color: var(--color-success); }
    .status-btn--disqualified { color: var(--color-error); }
    .status-btn.active.status-btn--new { background: var(--color-info-light); }
    .status-btn.active.status-btn--contacted { background: var(--color-warning-light); }
    .status-btn.active.status-btn--qualified { background: var(--color-success-light); }
    .status-btn.active.status-btn--disqualified { background: var(--color-error-light); }
    .loading-state {
      text-align: center;
      padding: var(--spacing-12);
      color: var(--color-text-muted);
    }
  `],
})
export class LeadDetailComponent implements OnInit {
    private http = inject(HttpClient);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private fb = inject(FormBuilder);
    authService = inject(AuthService);

    lead = signal<Lead | null>(null);
    assignees = signal<User[]>([]);
    isLoading = signal(true);
    isSaving = signal(false);
    statuses = STATUSES;

    form: FormGroup = this.fb.group({
        status: [''],
        assignedTo: [null],
        tagsInput: [''],
        notes: [''],
    });

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadLead(id);
            this.loadAssignees();
        }
    }

    private loadLead(id: string): void {
        this.http.get<Lead>(`${environment.apiUrl}/leads/${id}`).subscribe({
            next: (lead) => {
                this.lead.set(lead);
                this.form.patchValue({
                    status: lead.status,
                    assignedTo: lead.assignedTo,
                    tagsInput: lead.tags.join(', '),
                    notes: lead.notes || '',
                });
                this.isLoading.set(false);
            },
            error: () => {
                this.router.navigate(['/leads']);
            },
        });
    }

    private loadAssignees(): void {
        this.http.get<User[]>(`${environment.apiUrl}/users/assignees`).subscribe({
            next: (users) => this.assignees.set(users),
        });
    }

    updateLead(): void {
        const lead = this.lead();
        if (!lead) return;

        this.isSaving.set(true);
        const value = this.form.value;

        const payload = {
            status: value.status,
            assignedTo: value.assignedTo || null,
            tags: value.tagsInput.split(',').map((t: string) => t.trim()).filter((t: string) => t),
            notes: value.notes,
        };

        this.http.put<Lead>(`${environment.apiUrl}/leads/${lead.id}`, payload).subscribe({
            next: (updated) => {
                this.lead.set(updated);
                this.isSaving.set(false);
            },
            error: () => {
                this.isSaving.set(false);
            },
        });
    }

    deleteLead(): void {
        const lead = this.lead();
        if (!lead || !confirm('Are you sure you want to delete this lead?')) return;

        this.http.delete(`${environment.apiUrl}/leads/${lead.id}`).subscribe({
            next: () => {
                this.router.navigate(['/leads']);
            },
        });
    }
}
