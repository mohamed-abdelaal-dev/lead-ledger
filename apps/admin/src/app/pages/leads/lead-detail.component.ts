import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AuthFacade, LeadFacade, UserFacade, Lead, UpdateLeadDto, User } from '@leadledger/data-access';
import { Button } from 'primeng/button';
import { SelectButton } from 'primeng/selectbutton';
import { Select } from 'primeng/select';
import { AutoComplete } from 'primeng/autocomplete';
import { Textarea } from 'primeng/textarea';
import { Card } from 'primeng/card';
import { Panel } from 'primeng/panel';
import { Tag } from 'primeng/tag';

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
    AutoComplete,
    Textarea,
    Card,
    Panel,
    Tag
  ],
  templateUrl: './lead-detail.component.html',
  styleUrl: './lead-detail.component.scss',
})
export class LeadDetailComponent implements OnInit {
  private leadFacade = inject(LeadFacade);
  private userFacade = inject(UserFacade);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  authService = inject(AuthFacade);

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
    tags: [[]],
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
    this.leadFacade.getById(id).subscribe({
      next: (lead) => {
        if (!lead) {
          this.router.navigate(['/leads']);
          return;
        }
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
    this.userFacade.getAll().subscribe({
      next: (users) => this.assignees.set(users),
    });
  }

  updateLead(): void {
    const lead = this.lead();
    if (!lead) return;

    this.isSaving.set(true);
    const value = this.form.value;

    const payload: UpdateLeadDto = {
      status: value.status,
      assignedTo: value.assignedTo || null,
      tags: value.tags,
      notes: value.notes,
    };

    this.leadFacade.update(lead.id, payload).subscribe({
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

    this.leadFacade.delete(lead.id).subscribe({
      next: () => {
        this.router.navigate(['/leads']);
      },
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  searchTags(event: any): void {
    // AutoComplete free-text entry
  }
}
