import { BaseEntity } from './base.entity';
import { Contribution } from './contribution.entity';
import { Transaction } from './transaction.entity';
export declare enum PaymentStatus {
    PENDING = "pending",
    PAID = "paid",
    OVERDUE = "overdue",
    FAILED = "failed",
    CANCELLED = "cancelled"
}
export declare class ContributionPayment extends BaseEntity {
    contributionId: string;
    contribution: Contribution;
    transactionId?: string;
    transaction?: Transaction;
    amount: number;
    dueDate: Date;
    paidDate?: Date;
    status: PaymentStatus;
    reminderSent: boolean;
}
