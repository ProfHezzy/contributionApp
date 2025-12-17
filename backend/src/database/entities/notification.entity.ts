import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

export enum NotificationType {
    PAYMENT_DUE = 'payment_due',
    PAYMENT_RECEIVED = 'payment_received',
    PAYOUT_RECEIVED = 'payout_received',
    GROUP_INVITE = 'group_invite',
    GROUP_MESSAGE = 'group_message',
    KYC_UPDATE = 'kyc_update',
    SECURITY_ALERT = 'security_alert',
    SYSTEM = 'system',
}

export enum NotificationPriority {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    URGENT = 'urgent',
}

@Entity('notifications')
export class Notification extends BaseEntity {
    @Column({ name: 'user_id' })
    @Index()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({
        type: 'enum',
        enum: NotificationType,
    })
    type: NotificationType;

    @Column()
    title: string;

    @Column({ type: 'text' })
    message: string;

    @Column({ type: 'json', nullable: true })
    data?: Record<string, any>;

    @Column({ name: 'is_read', default: false })
    isRead: boolean;

    @Column({
        type: 'enum',
        enum: NotificationPriority,
        default: NotificationPriority.MEDIUM,
    })
    priority: NotificationPriority;

    @Column({ name: 'read_at', type: 'timestamp', nullable: true })
    readAt?: Date;

    @Column({ name: 'action_url', nullable: true })
    actionUrl?: string;
}
