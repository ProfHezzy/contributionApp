import { BaseEntity } from './base.entity';
import { Contribution } from './contribution.entity';
import { Transaction } from './transaction.entity';
export declare enum PayoutStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed"
}
export declare class Payout extends BaseEntity {
    contributionId: string;
    contribution: Contribution;
    transactionId?: string;
    transaction?: Transaction;
    amount: number;
    payoutDate: Date;
    status: PayoutStatus;
    recipientUserId: string;
    processedAt?: Date;
}
