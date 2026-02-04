import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as path from 'path';
import * as fs from 'fs';
import { User, UserRole } from '../entities/user.entity';
import { Lead, LeadStatus } from '../entities/lead.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { RefreshToken } from '../entities/refresh-token.entity';

// Resolve database path from script location
const dbDir = path.resolve(__dirname, '../../../../database');
const dbPath = path.join(dbDir, 'leadledger.db');

// Ensure database directory exists
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

console.log('🌱 Starting database seed...');
console.log(`📁 Database path: ${dbPath}`);

const AppDataSource = new DataSource({
    type: 'sqlite',
    database: dbPath,
    entities: [User, Lead, AuditLog, RefreshToken],
    synchronize: true,
});

async function seed() {
    try {
        await AppDataSource.initialize();
        console.log('📦 Database connected');

        const userRepo = AppDataSource.getRepository(User);
        const leadRepo = AppDataSource.getRepository(Lead);

        // Clear existing data (leads first due to FK constraints)
        await AppDataSource.getRepository(AuditLog).clear();
        await AppDataSource.getRepository(RefreshToken).clear();
        await leadRepo.clear();
        await userRepo.clear();
        console.log('🧹 Cleared existing data');

        // Create users
        const adminPassword = await bcrypt.hash('admin123', 10);
        const agentPassword = await bcrypt.hash('agent123', 10);
        const viewerPassword = await bcrypt.hash('viewer123', 10);

        const admin = await userRepo.save({
            email: 'admin@leadledger.com',
            passwordHash: adminPassword,
            fullName: 'Admin User',
            role: UserRole.Admin,
        });

        const agent = await userRepo.save({
            email: 'agent@leadledger.com',
            passwordHash: agentPassword,
            fullName: 'Sales Agent',
            role: UserRole.Agent,
        });

        await userRepo.save({
            email: 'viewer@leadledger.com',
            passwordHash: viewerPassword,
            fullName: 'View Only User',
            role: UserRole.Viewer,
        });

        console.log('👤 Created 3 users');

        // Create sample leads
        const sampleLeads = [
            { fullName: 'John Smith', email: 'john.smith@example.com', phone: '+1234567890', status: LeadStatus.New, assignedTo: null },
            { fullName: 'Jane Doe', email: 'jane.doe@example.com', phone: '+1987654321', status: LeadStatus.Contacted, assignedTo: agent.id, tags: ['hot', 'enterprise'] },
            { fullName: 'Bob Wilson', email: 'bob.wilson@example.com', phone: '+1122334455', status: LeadStatus.Qualified, assignedTo: agent.id, notes: 'Very interested in premium plan' },
            { fullName: 'Alice Brown', email: 'alice.brown@example.com', phone: '+1555666777', status: LeadStatus.New, assignedTo: null },
            { fullName: 'Charlie Davis', email: 'charlie.davis@example.com', phone: '+1888999000', status: LeadStatus.Disqualified, assignedTo: admin.id, notes: 'Budget too low' },
        ];

        for (const lead of sampleLeads) {
            await leadRepo.save({
                ...lead,
                consent: true,
                tags: lead.tags || [],
            });
        }

        console.log('📋 Created 5 sample leads');
        console.log('\n✅ Seed complete!');
        console.log('\n📧 Login credentials:');
        console.log('   Admin: admin@leadledger.com / admin123');
        console.log('   Agent: agent@leadledger.com / agent123');
        console.log('   Viewer: viewer@leadledger.com / viewer123');

        await AppDataSource.destroy();
    } catch (err) {
        console.error('❌ Seed error:', err);
        process.exit(1);
    }
}

seed();
