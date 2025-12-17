import { BaseEntity } from './base.entity';
import { Wallet } from './wallet.entity';
export declare enum TransactionType {
    DEPOSIT = "deposit",
    WITHDRAWAL = "withdrawal",
    TRANSFER = "transfer",
    CONTRIBUTION = "contribution",
    PAYOUT = "payout",
    REFUND = "refund",
    FEE = "fee"
}
export declare enum TransactionStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed",
    CANCELLED = "cancelled"
}
export declare class Transaction extends BaseEntity {
    walletId: string;
    wallet: Wallet;
    type: TransactionType;
    amount: number;
    currency: string;
    status: TransactionStatus;
    reference: string;
    metadata?: Record<string, any>;
    description?: string;
    fromWalletId?: string;
    toWalletId?: string;
}
