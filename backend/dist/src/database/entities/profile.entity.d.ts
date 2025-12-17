import { BaseEntity } from './base.entity';
import { User } from './user.entity';
export declare class Profile extends BaseEntity {
    userId: string;
    user: User;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
    dateOfBirth?: Date;
    country?: string;
    preferences?: Record<string, any>;
}
