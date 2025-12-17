import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Like } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Transaction, TransactionStatus } from '../../database/entities/transaction.entity';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';

@Injectable()
export class AdminService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @InjectRepository(Transaction)
        private readonly transactionRepository: Repository<Transaction>,
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Get all users with pagination and search
     */
    async getAllUsers(query: AdminUserQueryDto) {
        const { page = 1, limit = 20, search } = query;
        const skip = (page - 1) * limit;

        const queryBuilder = this.userRepository.createQueryBuilder('user')
            .leftJoinAndSelect('user.profile', 'profile')
            .orderBy('user.createdAt', 'DESC')
            .skip(skip)
            .take(limit);

        if (search) {
            queryBuilder.where(
                'user.email LIKE :search OR user.phone LIKE :search OR profile.firstName LIKE :search OR profile.lastName LIKE :search',
                { search: `%${search}%` }
            );
        }

        const [users, total] = await queryBuilder.getManyAndCount();

        // Sanitize sensitive info
        const sanitizedUsers = users.map(user => {
            const { passwordHash, refreshToken, ...rest } = user;
            return rest;
        });

        return {
            users: sanitizedUsers,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    /**
     * Get user details by ID
     */
    async getUserDetails(userId: string) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['profile'],
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const { passwordHash, refreshToken, ...rest } = user;
        return rest;
    }

    /**
     * Update user status (block/unblock)
     */
    async updateUserStatus(userId: string, isActive: boolean) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new NotFoundException('User not found');
        }

        user.isActive = isActive;
        await this.userRepository.save(user);

        return { message: `User ${isActive ? 'activated' : 'deactivated'} successfully` };
    }

    /**
     * Get dashboard statistics
     */
    async getDashboardStats() {
        const totalUsers = await this.userRepository.count();
        const totalTransactions = await this.transactionRepository.count();

        // Calculate total volume (completed transactions)
        // Note: In production, handle currencies properly. Assumes base currency or single currency for sum.
        const volumeResult = await this.transactionRepository
            .createQueryBuilder('transaction')
            .select('SUM(transaction.amount)', 'total')
            .where('transaction.status = :status', { status: TransactionStatus.COMPLETED })
            .andWhere('transaction.amount > 0') // Only count inflows/credits for volume metric? Or absolute volume?
            // Let's count all positive completed transactions (Deposits + Transfers In)
            .getRawOne();

        return {
            totalUsers,
            totalTransactions,
            totalVolume: Number(volumeResult?.total || 0),
        };
    }
}
