import { BaseEntity } from './base.entity';
import { Profile } from './profile.entity';
import { UserRole } from '../enums';
export declare class User extends BaseEntity {
    email: string;
    phone?: string;
    passwordHash: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    isActive: boolean;
    role: UserRole;
    lastLogin?: Date;
    emailVerificationToken?: string;
    emailVerificationExpiry?: Date;
    phoneVerificationCode?: string;
    phoneVerificationExpiry?: Date;
    passwordResetToken?: string;
    passwordResetExpiry?: Date;
    refreshToken?: string;
    profile?: Profile;
}
