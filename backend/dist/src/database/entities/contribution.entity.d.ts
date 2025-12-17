import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { Group } from './group.entity';
import { ContributionPayment } from './contribution-payment.entity';
import { Payout } from './payout.entity';
import { ContributionFrequency, ContributionStatus } from '../enums';
export declare class Contribution extends BaseEntity {
    userId: string;
    user: User;
    groupId?: string;
    group?: Group;
    frequency: ContributionFrequency;
    amount: number;
    currency: string;
    startDate: Date;
    endDate?: Date;
    status: ContributionStatus;
    autoDebit: boolean;
    nextPaymentDate?: Date;
    totalPaid: number;
    payments: ContributionPayment[];
    payouts: Payout[];
}
