import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuditService, AuditFilter } from './audit.service';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../../entities/user.entity';

@Controller('audit')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.Admin, UserRole.Agent)
export class AuditController {
    constructor(private readonly auditService: AuditService) { }

    @Get()
    async findAll(@Query() query: AuditFilter) {
        const filter: AuditFilter = {
            ...query,
            page: query.page ? Number(query.page) : 1,
            limit: query.limit ? Number(query.limit) : 20,
        };
        return this.auditService.findAll(filter);
    }

    @Get('lead/:leadId')
    async findByLeadId(@Param('leadId') leadId: string) {
        return this.auditService.findByLeadId(leadId);
    }
}
