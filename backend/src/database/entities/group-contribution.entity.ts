import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Group } from './group.entity';
import { ContributionFrequency } from '../enums';

@Entity('group_contributions')
export class GroupContribution extends BaseEntity {
    @Column({ name: 'group_id' })
    @Index()
    groupId: string;

    @ManyToOne(() => Group, (group) => group.contributions)
    @JoinColumn({ name: 'group_id' })
    group: Group;

    @Column({
        type: 'decimal',
        precision: 15,
        scale: 2,
    })
    amount: number;

    @Column({
        type: 'enum',
        enum: ContributionFrequency,
    })
    frequency: ContributionFrequency;

    @Column({ name: 'payout_order', type: 'json', nullable: true })
    payoutOrder?: number[];

    @Column({ type: 'json', nullable: true })
    rules?: Record<string, any>;

    @Column({ name: 'current_cycle', default: 1 })
    currentCycle: number;

    @Column({ name: 'total_cycles', nullable: true })
    totalCycles?: number;

    @Column({ name: 'cycle_start_date', type: 'date', nullable: true })
    cycleStartDate?: Date;

    @Column({ name: 'next_payout_date', type: 'date', nullable: true })
    nextPayoutDate?: Date;
}
