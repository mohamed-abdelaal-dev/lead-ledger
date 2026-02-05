import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { Button } from 'primeng/button';
import { SelectButton } from 'primeng/selectbutton';
import { Select } from 'primeng/select';
import { AutoComplete } from 'primeng/autocomplete';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { Card } from 'primeng/card';
import { Panel } from 'primeng/panel';
import { Tag } from 'primeng/tag';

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

@Component({
  selector: 'app-lead-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    Button,
    SelectButton,
    Select,
    Select,
    AutoComplete,
    InputText,
    InputText,
    Textarea,
    Card,
    Panel,
    Tag
  ],
  templateUrl: './lead-detail.component.html',
  styleUrl: './lead-detail.component.scss',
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

  statusOptions = [
    { label: 'New', value: 'New' },
    { label: 'Contacted', value: 'Contacted' },
    { label: 'Qualified', value: 'Qualified' },
    { label: 'Disqualified', value: 'Disqualified' }
  ];

  form: FormGroup = this.fb.group({
    status: [''],
    assignedTo: [null],
    tags: [[]], // Changed to match p-chips array requirement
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
          tags: lead.tags || [],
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
      tags: value.tags, // p-chips returns string[] directly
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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  searchTags(event: any): void {
    // For free-text entry in AutoComplete, we don't strictly need to filter a list
    // if we just want to allow adding what the user typed.
    // However, AutoComplete typically expects suggestions to be popped up.
    // If we want simple "enter to add", it might handle it without suggestions if filtered logic is empty.
    // Or we can just return the query itself as a suggestion to make it clickable.
    // this.filteredTags = [event.query]; // If we had a filteredTags variable
  }
}
