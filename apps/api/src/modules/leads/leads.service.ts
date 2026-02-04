import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LeadsRepository, LeadFilter, PaginatedResult } from './leads.repository';
import { AuditService } from '../audit/audit.service';
import { Lead, LeadStatus } from '../../entities/lead.entity';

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
    status?: LeadStatus;
    tags?: string[];
    assignedTo?: string | null;
}

@Injectable()
export class LeadsService {
    constructor(
        private readonly leadsRepository: LeadsRepository,
        private readonly auditService: AuditService,
    ) { }

    /**
     * Public lead submission (from website form)
     */
    async submitLead(dto: CreateLeadDto): Promise<Lead> {
        // Honeypot check - if filled, it's likely a bot
        if (dto.honeypot && dto.honeypot.trim() !== '') {
            throw new BadRequestException('Invalid submission');
        }

        // Check consent
        if (!dto.consent) {
            throw new BadRequestException('Consent is required');
        }

        const lead = await this.leadsRepository.create({
            fullName: dto.fullName,
            email: dto.email,
            phone: dto.phone,
            notes: dto.notes || null,
            consent: dto.consent,
            status: LeadStatus.New,
            tags: [],
        });

        return lead;
    }

    /**
     * Get all leads with filtering (admin)
     */
    async findAll(filter: LeadFilter): Promise<PaginatedResult<Lead>> {
        return this.leadsRepository.findAll(filter);
    }

    /**
     * Get single lead by ID
     */
    async findById(id: string): Promise<Lead> {
        const lead = await this.leadsRepository.findById(id);
        if (!lead) {
            throw new NotFoundException(`Lead with ID ${id} not found`);
        }
        return lead;
    }

    /**
     * Update lead (admin)
     */
    async update(id: string, dto: UpdateLeadDto, userId: string): Promise<Lead> {
        const existingLead = await this.findById(id);

        // Prepare update data
        const updateData: Partial<Lead> = {};
        const changes: Record<string, { from: unknown; to: unknown }> = {};

        if (dto.fullName !== undefined && dto.fullName !== existingLead.fullName) {
            changes.fullName = { from: existingLead.fullName, to: dto.fullName };
            updateData.fullName = dto.fullName;
        }

        if (dto.email !== undefined && dto.email !== existingLead.email) {
            changes.email = { from: existingLead.email, to: dto.email };
            updateData.email = dto.email;
        }

        if (dto.phone !== undefined && dto.phone !== existingLead.phone) {
            changes.phone = { from: existingLead.phone, to: dto.phone };
            updateData.phone = dto.phone;
        }

        if (dto.notes !== undefined && dto.notes !== existingLead.notes) {
            changes.notes = { from: existingLead.notes, to: dto.notes };
            updateData.notes = dto.notes;
        }

        if (dto.status !== undefined && dto.status !== existingLead.status) {
            changes.status = { from: existingLead.status, to: dto.status };
            updateData.status = dto.status;
        }

        if (dto.tags !== undefined) {
            const existingTags = existingLead.tags.sort().join(',');
            const newTags = dto.tags.sort().join(',');
            if (existingTags !== newTags) {
                changes.tags = { from: existingLead.tags, to: dto.tags };
                updateData.tags = dto.tags;
            }
        }

        if (dto.assignedTo !== undefined && dto.assignedTo !== existingLead.assignedTo) {
            changes.assignedTo = { from: existingLead.assignedTo, to: dto.assignedTo };
            updateData.assignedTo = dto.assignedTo;
        }

        // Only update if there are changes
        if (Object.keys(updateData).length === 0) {
            return existingLead;
        }

        const updatedLead = await this.leadsRepository.update(id, updateData);

        // Create audit log
        await this.auditService.logChange(
            id,
            userId,
            'UPDATE',
            { ...existingLead },
            { ...existingLead, ...updateData },
        );

        return updatedLead!;
    }

    /**
     * Delete lead (admin only)
     */
    async delete(id: string, userId: string): Promise<void> {
        const lead = await this.findById(id);

        await this.auditService.logChange(
            id,
            userId,
            'DELETE',
            { ...lead },
            null,
        );

        await this.leadsRepository.delete(id);
    }

    /**
     * Export leads to CSV format
     */
    async exportToCsv(filter: LeadFilter): Promise<string> {
        // Get all matching leads (no pagination for export)
        const results = await this.leadsRepository.findAll({
            ...filter,
            page: 1,
            limit: 10000,
        });

        const headers = ['ID', 'Full Name', 'Email', 'Phone', 'Status', 'Tags', 'Assigned To', 'Notes', 'Created At', 'Updated At'];

        const rows = results.data.map(lead => [
            lead.id,
            `"${lead.fullName.replace(/"/g, '""')}"`,
            lead.email,
            lead.phone,
            lead.status,
            `"${lead.tags.join(', ')}"`,
            lead.assignedToUser?.fullName || '',
            `"${(lead.notes || '').replace(/"/g, '""')}"`,
            lead.createdAt.toISOString(),
            lead.updatedAt.toISOString(),
        ]);

        return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    }
}
