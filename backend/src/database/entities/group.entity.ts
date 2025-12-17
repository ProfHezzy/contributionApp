import { Entity, Column, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { GroupMember } from './group-member.entity';
import { GroupContribution } from './group-contribution.entity';
import { Message } from './message.entity';

export enum GroupType {
    ROTATIONAL = 'rotational',
    COLLECTIVE = 'collective',
    TARGET_BASED = 'target_based',
    CUSTOM = 'custom',
}

export enum GroupVisibility {
    PUBLIC = 'public',
    PRIVATE = 'private',
    INVITE_ONLY = 'invite_only',
}

export enum GroupStatus {
    ACTIVE = 'active',
    PAUSED = 'paused',
    COMPLETED = 'completed',
    ARCHIVED = 'archived',
}

@Entity('groups')
export class Group extends BaseEntity {
    @Column({ name: 'creator_id' })
    @Index()
    creatorId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'creator_id' })
    creator: User;

    @Column()
    name: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column({
        type: 'enum',
        enum: GroupType,
    })
    type: GroupType;

    @Column({
        type: 'enum',
        enum: GroupVisibility,
        default: GroupVisibility.PUBLIC,
    })
    visibility: GroupVisibility;

    @Column({ name: 'max_members', default: 50 })
    maxMembers: number;

    @Column({
        type: 'enum',
        enum: GroupStatus,
        default: GroupStatus.ACTIVE,
    })
    status: GroupStatus;

    @Column({ name: 'image_url', nullable: true })
    imageUrl?: string;

    @OneToMany(() => GroupMember, (member) => member.group)
    members: GroupMember[];

    @OneToMany(() => GroupContribution, (contribution) => contribution.group)
    contributions: GroupContribution[];

    @OneToMany(() => Message, (message) => message.group)
    messages: Message[];
}
