import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from 'typeorm';
import { Lead } from './lead.entity';
import { AuditLog } from './audit-log.entity';
import { RefreshToken } from './refresh-token.entity';

export enum UserRole {
    Admin = 'Admin',
    Agent = 'Agent',
    Viewer = 'Viewer',
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    email: string;

    @Column()
    passwordHash: string;

    @Column()
    fullName: string;

    @Column({
        type: 'text',
        default: UserRole.Agent,
    })
    role: UserRole;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => Lead, (lead) => lead.assignedToUser)
    assignedLeads: Lead[];

    @OneToMany(() => AuditLog, (log) => log.user)
    auditLogs: AuditLog[];

    @OneToMany(() => RefreshToken, (token) => token.user)
    refreshTokens: RefreshToken[];
}
