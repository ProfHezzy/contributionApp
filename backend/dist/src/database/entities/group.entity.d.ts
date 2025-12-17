import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { GroupMember } from './group-member.entity';
import { GroupContribution } from './group-contribution.entity';
import { Message } from './message.entity';
export declare enum GroupType {
    ROTATIONAL = "rotational",
    COLLECTIVE = "collective",
    TARGET_BASED = "target_based",
    CUSTOM = "custom"
}
export declare enum GroupVisibility {
    PUBLIC = "public",
    PRIVATE = "private",
    INVITE_ONLY = "invite_only"
}
export declare enum GroupStatus {
    ACTIVE = "active",
    PAUSED = "paused",
    COMPLETED = "completed",
    ARCHIVED = "archived"
}
export declare class Group extends BaseEntity {
    creatorId: string;
    creator: User;
    name: string;
    description?: string;
    type: GroupType;
    visibility: GroupVisibility;
    maxMembers: number;
    status: GroupStatus;
    imageUrl?: string;
    members: GroupMember[];
    contributions: GroupContribution[];
    messages: Message[];
}
