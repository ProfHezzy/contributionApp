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
        return this.userRepository.findOne({ where: { id } });
    }

    /**
     * Find user by email
     */
    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { email } });
    }

    /**
     * Find user by phone
     */
    async findByPhone(phone: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { phone } });
    }

    /**
     * Find user by email or phone
     */
    async findByEmailOrPhone(emailOrPhone: string): Promise<User | null> {
        // Check if it's an email (contains @)
        if (emailOrPhone.includes('@')) {
            return this.findByEmail(emailOrPhone);
        }
        return this.findByPhone(emailOrPhone);
    }

    /**
     * Update user
     */
    async update(id: string, updateData: any): Promise<User | null> {
        const { firstName, lastName, ...directUserData } = updateData;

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
     * Update last login timestamp
     */
    async updateLastLogin(id: string): Promise<void> {
        await this.userRepository.update(id, {
            lastLogin: new Date(),
        });
    }
}
