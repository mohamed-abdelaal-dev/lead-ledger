import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead, LeadStatus } from '../../entities/lead.entity';

export interface LeadFilter {
    search?: string;
    status?: LeadStatus[];
    assignedTo?: string;
    tags?: string[];
    dateFrom?: Date;
    dateTo?: Date;
    page?: number;
    limit?: number;
    sortBy?: 'createdAt' | 'updatedAt' | 'fullName' | 'status';
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

// Type for update data - only scalar fields, no relations
interface LeadUpdateData {
    fullName?: string;
    email?: string;
    phone?: string;
    notes?: string | null;
    consent?: boolean;
    status?: LeadStatus;
    tags?: string[];
    assignedTo?: string | null;
}

/**
 * Repository pattern implementation for Lead entity.
 * This abstraction allows swapping SQLite → PostgreSQL/MySQL without changing service layer.
 */
@Injectable()
export class LeadsRepository {
    constructor(
        @InjectRepository(Lead)
        private readonly repository: Repository<Lead>,
    ) { }

    async create(data: Partial<Lead>): Promise<Lead> {
        const lead = this.repository.create(data);
        return this.repository.save(lead);
    }

    async findById(id: string): Promise<Lead | null> {
        return this.repository.findOne({
            where: { id },
            relations: ['assignedToUser'],
        });
    }

    async findAll(filter: LeadFilter): Promise<PaginatedResult<Lead>> {
        const page = filter.page || 1;
        const limit = Math.min(filter.limit || 20, 100);
        const skip = (page - 1) * limit;
        const sortBy = filter.sortBy || 'createdAt';
        const sortOrder = (filter.sortOrder?.toUpperCase() as 'ASC' | 'DESC') || 'DESC';

        const queryBuilder = this.repository
            .createQueryBuilder('lead')
            .leftJoinAndSelect('lead.assignedToUser', 'user');

        // Search filter
        if (filter.search) {
            queryBuilder.andWhere(
                '(lead.fullName LIKE :search OR lead.email LIKE :search OR lead.phone LIKE :search)',
                { search: `%${filter.search}%` },
            );
        }

        // Status filter
        if (filter.status && filter.status.length > 0) {
            queryBuilder.andWhere('lead.status IN (:...statuses)', { statuses: filter.status });
        }

        // Assigned to filter
        if (filter.assignedTo) {
            queryBuilder.andWhere('lead.assignedTo = :assignedTo', { assignedTo: filter.assignedTo });
        }

        // Date range filter
        if (filter.dateFrom) {
            queryBuilder.andWhere('lead.createdAt >= :dateFrom', { dateFrom: filter.dateFrom });
        }
        if (filter.dateTo) {
            queryBuilder.andWhere('lead.createdAt <= :dateTo', { dateTo: filter.dateTo });
        }

        // Sorting
        queryBuilder.orderBy(`lead.${sortBy}`, sortOrder);

        // Pagination
        const [data, total] = await queryBuilder
            .skip(skip)
            .take(limit)
            .getManyAndCount();

        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async update(id: string, data: LeadUpdateData): Promise<Lead | null> {
        await this.repository.update(id, data);
        return this.findById(id);
    }

    async delete(id: string): Promise<boolean> {
        const result = await this.repository.delete(id);
        return (result.affected ?? 0) > 0;
    }

    async findByEmail(email: string): Promise<Lead | null> {
        return this.repository.findOne({ where: { email } });
    }
}
