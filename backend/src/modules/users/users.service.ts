import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Profile } from '../../database/entities/profile.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @InjectRepository(Profile)
        private readonly profileRepository: Repository<Profile>,
    ) { }

    /**
     * Create a new user with profile
     */
    async create(userData: Partial<User>, profileData?: Partial<Profile>): Promise<User> {
        if (userData.email) {
            userData.email = userData.email.trim().toLowerCase();
        }
        if (userData.phone) {
            userData.phone = userData.phone.trim();
        }
        const user = this.userRepository.create(userData);
        const savedUser = await this.userRepository.save(user);

        if (profileData) {
            const profile = this.profileRepository.create({
                ...profileData,
                userId: savedUser.id,
            });
            await this.profileRepository.save(profile);
        }

        return savedUser;
    }

    /**
     * Find user by ID
     */
    async findById(id: string): Promise<User | null> {
        return this.userRepository.findOne({
            where: { id },
            relations: ['profile'],
        });
    }

    /**
     * Find user by email
     */
    async findByEmail(email: string): Promise<User | null> {
        if (!email) return null;
        const normalizedEmail = email.trim().toLowerCase();
        return this.userRepository.createQueryBuilder('user')
            .where('LOWER(user.email) = :email', { email: normalizedEmail })
            .leftJoinAndSelect('user.profile', 'profile')
            .getOne();
    }

    /**
     * Find user by phone
     */
    async findByPhone(phone: string): Promise<User | null> {
        if (!phone) return null;
        const normalizedPhone = phone.trim();
        return this.userRepository.findOne({ where: { phone: normalizedPhone }, relations: ['profile'] });
    }

    /**
     * Find user by email or phone
     */
    async findByEmailOrPhone(emailOrPhone: string): Promise<User | null> {
        if (!emailOrPhone) return null;
        const identifier = emailOrPhone.trim();
        // Check if it's an email (contains @)
        if (identifier.includes('@')) {
            return this.findByEmail(identifier);
        }
        return this.findByPhone(identifier);
    }

    /**
     * Update user
     */
    async update(id: string, updateData: any): Promise<User | null> {
        const { firstName, lastName, ...directUserData } = updateData;

        // Trim email/phone if they are being updated
        if (directUserData.email) directUserData.email = directUserData.email.trim().toLowerCase();
        if (directUserData.phone) directUserData.phone = directUserData.phone.trim();

        // Update User entity if there are direct user data fields
        if (Object.keys(directUserData).length > 0) {
            await this.userRepository.update(id, directUserData);
        }

        // Update Profile entity if profile fields are provided
        if (firstName !== undefined || lastName !== undefined) {
            const profileUpdate: any = {};
            if (firstName !== undefined) profileUpdate.firstName = firstName;
            if (lastName !== undefined) profileUpdate.lastName = lastName;

            await this.profileRepository.update({ userId: id }, profileUpdate);
        }

        return this.findById(id);
    }

    /**
     * Update email verification status
     */
    async verifyEmail(id: string): Promise<User | null> {
        await this.userRepository.update(id, {
            emailVerified: true,
            emailVerificationToken: undefined,
            emailVerificationExpiry: undefined,
        });
        return this.findById(id);
    }

    /**
     * Update phone verification status
     */
    async verifyPhone(id: string): Promise<User | null> {
        await this.userRepository.update(id, {
            phoneVerified: true,
            phoneVerificationCode: undefined,
            phoneVerificationExpiry: undefined,
        });
        return this.findById(id);
    }

    /**
     * Update user last login
     */
    async updateLastLogin(id: string): Promise<void> {
        await this.userRepository.update(id, {
            lastLogin: new Date(),
        });
    }

    /**
     * Update user avatar URL
     */
    async updateAvatar(id: string, avatarUrl: string): Promise<User | null> {
        await this.profileRepository.update({ userId: id }, { avatarUrl });
        return this.findById(id);
    }
}
