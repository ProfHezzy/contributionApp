import { Entity, Column, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { Group } from './group.entity';
import { ContributionPayment } from './contribution-payment.entity';
import { Payout } from './payout.entity';
import { ContributionFrequency, ContributionStatus } from '../enums';

@Entity('contributions')
export class Contribution extends BaseEntity {
    @Column({ name: 'user_id' })
    @Index()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ name: 'group_id', nullable: true })
    @Index()
    groupId?: string;

    @ManyToOne(() => Group)
    @JoinColumn({ name: 'group_id' })
    group?: Group;

    @Column({
        type: 'enum',
        enum: ContributionFrequency,
    })
    frequency: ContributionFrequency;

    @Column({
        type: 'decimal',
        precision: 15,
        scale: 2,
    })
    amount: number;

    @Column({ length: 3 })
    currency: string;

    @Column({ name: 'start_date', type: 'date' })
    startDate: Date;

    @Column({ name: 'end_date', type: 'date', nullable: true })
    endDate?: Date;

    @Column({
        type: 'enum',
        enum: ContributionStatus,
        default: ContributionStatus.ACTIVE,
    })
    status: ContributionStatus;

    @Column({ name: 'auto_debit', default: false })
    autoDebit: boolean;

    @Column({ name: 'next_payment_date', type: 'date', nullable: true })
    nextPaymentDate?: Date;

    @Column({ name: 'total_paid', type: 'decimal', precision: 15, scale: 2, default: 0 })
    totalPaid: number;

    @OneToMany(() => ContributionPayment, (payment) => payment.contribution)
    payments: ContributionPayment[];

    @OneToMany(() => Payout, (payout) => payout.contribution)
    payouts: Payout[];
}
