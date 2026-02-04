import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
    Res,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { LeadsService, CreateLeadDto, UpdateLeadDto } from './leads.service';
import { LeadFilter } from './leads.repository';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../../entities/user.entity';
import { LeadStatus } from '../../entities/lead.entity';

interface AuthenticatedRequest {
    user: {
        sub: string;
        email: string;
        role: UserRole;
    };
}

@Controller('leads')
export class LeadsController {
    constructor(private readonly leadsService: LeadsService) { }

    /**
     * Public endpoint - Submit lead from website form
     */
    @Post('public/submit')
    @Throttle({ default: { limit: 3, ttl: 60000 } }) // 3 per minute
    @HttpCode(HttpStatus.CREATED)
    async submitLead(@Body() dto: CreateLeadDto) {
        const lead = await this.leadsService.submitLead(dto);
        return {
            success: true,
            message: 'Lead submitted successfully',
            data: { id: lead.id },
        };
    }

    /**
     * Get all leads with filtering (authenticated)
     */
    @Get()
    @UseGuards(AuthGuard('jwt'))
    async findAll(@Query() query: LeadFilter) {
        // Parse status array from query string
        const filter: LeadFilter = {
            ...query,
            status: query.status
                ? (Array.isArray(query.status) ? query.status : [query.status]) as LeadStatus[]
                : undefined,
            page: query.page ? Number(query.page) : 1,
            limit: query.limit ? Number(query.limit) : 20,
        };
        return this.leadsService.findAll(filter);
    }

    /**
     * Export leads to CSV (authenticated)
     */
    @Get('export')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(UserRole.Admin, UserRole.Agent)
    async exportCsv(@Query() query: LeadFilter, @Res() res: Response) {
        const csv = await this.leadsService.exportToCsv(query);

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=leads-${Date.now()}.csv`);
        res.send(csv);
    }

    /**
     * Get single lead by ID (authenticated)
     */
    @Get(':id')
    @UseGuards(AuthGuard('jwt'))
    async findById(@Param('id') id: string) {
        return this.leadsService.findById(id);
    }

    /**
     * Update lead (authenticated - Admin/Agent only)
     */
    @Put(':id')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(UserRole.Admin, UserRole.Agent)
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateLeadDto,
        @Request() req: AuthenticatedRequest,
    ) {
        return this.leadsService.update(id, dto, req.user.sub);
    }

    /**
     * Delete lead (authenticated - Admin only)
     */
    @Delete(':id')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(UserRole.Admin)
    @HttpCode(HttpStatus.NO_CONTENT)
    async delete(@Param('id') id: string, @Request() req: AuthenticatedRequest) {
        await this.leadsService.delete(id, req.user.sub);
    }
}
