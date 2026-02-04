import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../entities/audit-log.entity';

export interface AuditFilter {
    leadId?: string;
    userId?: string;
    action?: string;
    dateFrom?: Date;
    dateTo?: Date;
    page?: number;
    limit?: number;
}

@Injectable()
export class AuditService {
    constructor(
        @InjectRepository(AuditLog)
        private readonly auditRepository: Repository<AuditLog>,
    ) { }

    async logChange(
        leadId: string,
        userId: string,
        action: string,
        previousValue: Record<string, unknown> | null,
        newValue: Record<string, unknown> | null,
    ): Promise<AuditLog> {
        const log = this.auditRepository.create({
            leadId,
            userId,
            action,
            previousValue,
            newValue,
        });
        return this.auditRepository.save(log);
    }

    async findAll(filter: AuditFilter) {
        const page = filter.page || 1;
        const limit = Math.min(filter.limit || 20, 100);
        const skip = (page - 1) * limit;

        const queryBuilder = this.auditRepository
            .createQueryBuilder('audit')
            .leftJoinAndSelect('audit.lead', 'lead')
            .leftJoinAndSelect('audit.user', 'user');

        if (filter.leadId) {
            queryBuilder.andWhere('audit.leadId = :leadId', { leadId: filter.leadId });
        }

        if (filter.userId) {
            queryBuilder.andWhere('audit.userId = :userId', { userId: filter.userId });
        }

        if (filter.action) {
            queryBuilder.andWhere('audit.action = :action', { action: filter.action });
        }

        if (filter.dateFrom) {
            queryBuilder.andWhere('audit.createdAt >= :dateFrom', { dateFrom: filter.dateFrom });
        }

        if (filter.dateTo) {
            queryBuilder.andWhere('audit.createdAt <= :dateTo', { dateTo: filter.dateTo });
        }

        queryBuilder.orderBy('audit.createdAt', 'DESC');

        const [data, total] = await queryBuilder
            .skip(skip)
            .take(limit)
            .getManyAndCount();

        return {
            data: data.map((log) => ({
                id: log.id,
                leadId: log.leadId,
                leadName: log.lead?.fullName || 'Deleted',
                userId: log.userId,
                userName: log.user?.fullName || 'Unknown',
                action: log.action,
                previousValue: log.previousValue,
                newValue: log.newValue,
                createdAt: log.createdAt,
            })),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findByLeadId(leadId: string) {
        return this.findAll({ leadId });
    }
}
