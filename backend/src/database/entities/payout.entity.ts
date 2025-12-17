import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Contribution } from './contribution.entity';
import { Transaction } from './transaction.entity';

export enum PayoutStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    COMPLETED = 'completed',
    FAILED = 'failed',
}

@Entity('payouts')
export class Payout extends BaseEntity {
    @Column({ name: 'contribution_id' })
    @Index()
    contributionId: string;

    @ManyToOne(() => Contribution, (contribution) => contribution.payouts)
    @JoinColumn({ name: 'contribution_id' })
    contribution: Contribution;

    @Column({ name: 'transaction_id', nullable: true })
    @Index()
    transactionId?: string;

    @ManyToOne(() => Transaction)
    @JoinColumn({ name: 'transaction_id' })
    transaction?: Transaction;

    @Column({
        type: 'decimal',
        precision: 15,
        scale: 2,
    })
    amount: number;

    @Column({ name: 'payout_date', type: 'date' })
    payoutDate: Date;

    @Column({
        type: 'enum',
        enum: PayoutStatus,
        default: PayoutStatus.PENDING,
    })
    status: PayoutStatus;

    @Column({ name: 'recipient_user_id' })
    @Index()
    recipientUserId: string;

    @Column({ name: 'processed_at', type: 'timestamp', nullable: true })
    processedAt?: Date;
}
