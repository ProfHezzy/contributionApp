import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Wallet } from './wallet.entity';

export enum TransactionType {
    DEPOSIT = 'deposit',
    WITHDRAWAL = 'withdrawal',
    TRANSFER = 'transfer',
    CONTRIBUTION = 'contribution',
    PAYOUT = 'payout',
    REFUND = 'refund',
    FEE = 'fee',
}

export enum TransactionStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CANCELLED = 'cancelled',
}

@Entity('transactions')
export class Transaction extends BaseEntity {
    @Column({ name: 'wallet_id' })
    @Index()
    walletId: string;

    @ManyToOne(() => Wallet, (wallet) => wallet.transactions)
    @JoinColumn({ name: 'wallet_id' })
    wallet: Wallet;

    @Column({
        type: 'enum',
        enum: TransactionType,
    })
    type: TransactionType;

    @Column({
        type: 'decimal',
        precision: 15,
        scale: 2,
    })
    amount: number;

    @Column({ length: 3 })
    currency: string;

    @Column({
        type: 'enum',
        enum: TransactionStatus,
        default: TransactionStatus.PENDING,
    })
    status: TransactionStatus;

    @Column({ unique: true })
    @Index()
    reference: string;

    @Column({ type: 'json', nullable: true })
    metadata?: Record<string, any>;

    @Column({ nullable: true })
    description?: string;

    @Column({ name: 'from_wallet_id', nullable: true })
    fromWalletId?: string;

    @Column({ name: 'to_wallet_id', nullable: true })
    toWalletId?: string;
}
