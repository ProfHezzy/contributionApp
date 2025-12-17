import { BaseEntity } from './base.entity';
import { User } from './user.entity';
export declare enum NotificationType {
    PAYMENT_DUE = "payment_due",
    PAYMENT_RECEIVED = "payment_received",
    PAYOUT_RECEIVED = "payout_received",
    GROUP_INVITE = "group_invite",
    GROUP_MESSAGE = "group_message",
    KYC_UPDATE = "kyc_update",
    SECURITY_ALERT = "security_alert",
    SYSTEM = "system"
}
export declare enum NotificationPriority {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    URGENT = "urgent"
}
export declare class Notification extends BaseEntity {
    userId: string;
    user: User;
    type: NotificationType;
    title: string;
    message: string;
    data?: Record<string, any>;
    isRead: boolean;
    priority: NotificationPriority;
    readAt?: Date;
    actionUrl?: string;
}
