import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Lead } from './lead.entity';

@Entity('audit_logs')
export class AuditLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    leadId: string;

    @ManyToOne(() => Lead, (lead) => lead.auditLogs, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'leadId' })
    lead: Lead;

    @Column()
    userId: string;

    @ManyToOne(() => User, (user) => user.auditLogs)
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column()
    action: string; // CREATE, UPDATE, DELETE, STATUS_CHANGE, ASSIGN

    @Column({ type: 'simple-json', nullable: true })
    previousValue: Record<string, unknown> | null;

    @Column({ type: 'simple-json', nullable: true })
    newValue: Record<string, unknown> | null;

    @CreateDateColumn()
    createdAt: Date;
}
