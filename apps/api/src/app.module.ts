import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import * as path from 'path';
import { AuthModule } from './modules/auth/auth.module';
import { LeadsModule } from './modules/leads/leads.module';
import { UsersModule } from './modules/users/users.module';
import { AuditModule } from './modules/audit/audit.module';
import { AppController } from './app.controller';
import { User } from './entities/user.entity';
import { Lead } from './entities/lead.entity';
import { AuditLog } from './entities/audit-log.entity';
import { RefreshToken } from './entities/refresh-token.entity';

@Module({
    imports: [
        // SQLite Database
        TypeOrmModule.forRoot({
            type: 'sqlite',
            database: path.resolve(__dirname, '../../../database/leadledger.db'),
            entities: [User, Lead, AuditLog, RefreshToken],
            synchronize: true, // Auto-create tables (dev only)
            logging: false,
        }),

        // Rate Limiting
        ThrottlerModule.forRoot([
            {
                ttl: 60000, // 1 minute
                limit: 100, // requests per ttl
            },
        ]),

        // Feature Modules
        AuthModule,
        LeadsModule,
        UsersModule,
        AuditModule,
    ],
    controllers: [AppController],
    providers: [
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
    ],
})
export class AppModule { }

