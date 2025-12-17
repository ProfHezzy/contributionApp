import { BaseEntity } from './base.entity';
import { User } from './user.entity';
export declare enum AuditAction {
    CREATE = "create",
    UPDATE = "update",
    DELETE = "delete",
    LOGIN = "login",
    LOGOUT = "logout",
    TRANSFER = "transfer",
    DEPOSIT = "deposit",
    WITHDRAWAL = "withdrawal",
    KYC_SUBMIT = "kyc_submit",
    KYC_APPROVE = "kyc_approve",
    KYC_REJECT = "kyc_reject"
}
export declare class AuditLog extends BaseEntity {
    userId?: string;
    user?: User;
    action: AuditAction;
    entityType: string;
    entityId?: string;
    changes?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
    metadata?: Record<string, any>;
    description?: string;
}
