import { BaseEntity } from './base.entity';
import { Group } from './group.entity';
import { User } from './user.entity';
export declare enum GroupRole {
    ADMIN = "admin",
    MODERATOR = "moderator",
    MEMBER = "member"
}
export declare class GroupMember extends BaseEntity {
    groupId: string;
    group: Group;
    userId: string;
    user: User;
    role: GroupRole;
    joinedAt: Date;
    isActive: boolean;
    payoutPosition?: number;
    contributionScore: number;
}
