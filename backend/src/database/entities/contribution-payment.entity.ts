import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Contribution } from './contribution.entity';
import { Transaction } from './transaction.entity';

export enum PaymentStatus {
    PENDING = 'pending',
    PAID = 'paid',
    OVERDUE = 'overdue',
    FAILED = 'failed',
    CANCELLED = 'cancelled',
}

@Entity('contribution_payments')
export class ContributionPayment extends BaseEntity {
    @Column({ name: 'contribution_id' })
    @Index()
    contributionId: string;

    @ManyToOne(() => Contribution, (contribution) => contribution.payments)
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

    @Column({ name: 'due_date', type: 'date' })
    dueDate: Date;

    @Column({ name: 'paid_date', type: 'date', nullable: true })
    paidDate?: Date;

    @Column({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING,
    })
    status: PaymentStatus;

    @Column({ name: 'reminder_sent', default: false })
    reminderSent: boolean;
}
