import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';
import { LeadsRepository } from './leads.repository';
import { Lead } from '../../entities/lead.entity';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Lead]),
        AuditModule,
    ],
    controllers: [LeadsController],
    providers: [LeadsService, LeadsRepository],
    exports: [LeadsService],
})
export class LeadsModule { }
