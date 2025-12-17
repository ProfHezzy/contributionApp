import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

export enum AuditAction {
    CREATE = 'create',
    UPDATE = 'update',
    DELETE = 'delete',
    LOGIN = 'login',
    LOGOUT = 'logout',
    TRANSFER = 'transfer',
    DEPOSIT = 'deposit',
    WITHDRAWAL = 'withdrawal',
    KYC_SUBMIT = 'kyc_submit',
    KYC_APPROVE = 'kyc_approve',
    KYC_REJECT = 'kyc_reject',
}

@Entity('audit_logs')
export class AuditLog extends BaseEntity {
    @Column({ name: 'user_id', nullable: true })
    @Index()
    userId?: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user?: User;

    @Column({
        type: 'enum',
        enum: AuditAction,
    })
    action: AuditAction;

    @Column({ name: 'entity_type' })
    @Index()
    entityType: string;

    @Column({ name: 'entity_id', nullable: true })
    entityId?: string;

    @Column({ type: 'json', nullable: true })
    changes?: Record<string, any>;

    @Column({ name: 'ip_address', nullable: true })
    ipAddress?: string;

    @Column({ name: 'user_agent', type: 'text', nullable: true })
    userAgent?: string;

    @Column({ type: 'json', nullable: true })
    metadata?: Record<string, any>;

    @Column({ nullable: true })
    description?: string;
}
