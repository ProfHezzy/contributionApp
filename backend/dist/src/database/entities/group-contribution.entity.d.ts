import { BaseEntity } from './base.entity';
import { Group } from './group.entity';
import { ContributionFrequency } from '../enums';
export declare class GroupContribution extends BaseEntity {
    groupId: string;
    group: Group;
    amount: number;
    frequency: ContributionFrequency;
    payoutOrder?: number[];
    rules?: Record<string, any>;
    currentCycle: number;
    totalCycles?: number;
    cycleStartDate?: Date;
    nextPayoutDate?: Date;
}
