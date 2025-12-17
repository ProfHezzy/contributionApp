import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Group } from './group.entity';
import { User } from './user.entity';

export enum GroupRole {
    ADMIN = 'admin',
    MODERATOR = 'moderator',
    MEMBER = 'member',
}

@Entity('group_members')
@Index(['groupId', 'userId'], { unique: true })
export class GroupMember extends BaseEntity {
    @Column({ name: 'group_id' })
    @Index()
    groupId: string;

    @ManyToOne(() => Group, (group) => group.members)
    @JoinColumn({ name: 'group_id' })
    group: Group;

    @Column({ name: 'user_id' })
    @Index()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({
        type: 'enum',
        enum: GroupRole,
        default: GroupRole.MEMBER,
    })
    role: GroupRole;

    @Column({ name: 'joined_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    joinedAt: Date;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @Column({ name: 'payout_position', nullable: true })
    payoutPosition?: number;

    @Column({ name: 'contribution_score', type: 'decimal', precision: 10, scale: 2, default: 0 })
    contributionScore: number;
}
