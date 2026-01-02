import { Entity, Column, Index, OneToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Profile } from './profile.entity';
import { UserRole } from '../enums';
import { Wallet } from './wallet.entity';

@Entity('users')
export class User extends BaseEntity {
    @Column({ unique: true })
    @Index()
    email: string;

    @Column({ unique: true, nullable: true })
    @Index()
    phone?: string;

    @Column({ name: 'password_hash' })
    passwordHash: string;

    @Column({ name: 'email_verified', default: false })
    emailVerified: boolean;

    @Column({ name: 'phone_verified', default: false })
    phoneVerified: boolean;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.USER,
    })
    role: UserRole;

    @Column({ name: 'last_login', type: 'timestamp', nullable: true })
    lastLogin?: Date;

    // Email verification
    @Column({ name: 'email_verification_token', nullable: true })
    emailVerificationToken?: string;

    @Column({ name: 'email_verification_expiry', type: 'timestamp', nullable: true })
    emailVerificationExpiry?: Date;

    // Phone verification
    @Column({ name: 'phone_verification_code', nullable: true })
    phoneVerificationCode?: string;

    @Column({ name: 'phone_verification_expiry', type: 'timestamp', nullable: true })
    phoneVerificationExpiry?: Date;

    // Password reset
    @Column({ name: 'password_reset_token', nullable: true })
    passwordResetToken?: string;

    @Column({ name: 'password_reset_expiry', type: 'timestamp', nullable: true })
    passwordResetExpiry?: Date;

    // Refresh token (hashed)
    @Column({ name: 'refresh_token', nullable: true })
    refreshToken?: string;

    @OneToOne(() => Profile, (profile) => profile.user)
    profile?: Profile;

    @OneToMany(() => Wallet, (wallet) => wallet.user)
    wallets?: Wallet[];
}
