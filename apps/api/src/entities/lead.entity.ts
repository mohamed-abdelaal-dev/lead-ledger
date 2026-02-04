import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { AuditLog } from './audit-log.entity';

export enum LeadStatus {
    New = 'New',
    Contacted = 'Contacted',
    Qualified = 'Qualified',
    Disqualified = 'Disqualified',
}

@Entity('leads')
export class Lead {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    fullName: string;

    @Column()
    email: string;

    @Column()
    phone: string;

    @Column({ type: 'text', nullable: true })
    notes: string | null;

    @Column({ default: true })
    consent: boolean;

    @Column({
        type: 'text',
        default: LeadStatus.New,
    })
    status: LeadStatus;

    @Column({ type: 'simple-array', default: '' })
    tags: string[];

    @Column({ nullable: true })
    assignedTo: string | null;

    @ManyToOne(() => User, (user) => user.assignedLeads, { nullable: true })
    @JoinColumn({ name: 'assignedTo' })
    assignedToUser: User | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => AuditLog, (log) => log.lead)
    auditLogs: AuditLog[];
}
