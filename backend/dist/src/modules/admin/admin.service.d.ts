import { Repository, DataSource } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Transaction } from '../../database/entities/transaction.entity';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';
export declare class AdminService {
    private readonly userRepository;
    private readonly transactionRepository;
    private readonly dataSource;
    constructor(userRepository: Repository<User>, transactionRepository: Repository<Transaction>, dataSource: DataSource);
    getAllUsers(query: AdminUserQueryDto): Promise<{
        users: {
            email: string;
            phone?: string;
            emailVerified: boolean;
            phoneVerified: boolean;
            isActive: boolean;
            role: import("../../database/enums").UserRole;
            lastLogin?: Date;
            emailVerificationToken?: string;
            emailVerificationExpiry?: Date;
            phoneVerificationCode?: string;
            phoneVerificationExpiry?: Date;
            passwordResetToken?: string;
            passwordResetExpiry?: Date;
            profile?: import("../../database/entities").Profile;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt?: Date;
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getUserDetails(userId: string): Promise<{
        email: string;
        phone?: string;
        emailVerified: boolean;
        phoneVerified: boolean;
        isActive: boolean;
        role: import("../../database/enums").UserRole;
        lastLogin?: Date;
        emailVerificationToken?: string;
        emailVerificationExpiry?: Date;
        phoneVerificationCode?: string;
        phoneVerificationExpiry?: Date;
        passwordResetToken?: string;
        passwordResetExpiry?: Date;
        profile?: import("../../database/entities").Profile;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt?: Date;
    }>;
    updateUserStatus(userId: string, isActive: boolean): Promise<{
        message: string;
    }>;
    getDashboardStats(): Promise<{
        totalUsers: number;
        totalTransactions: number;
        totalVolume: number;
    }>;
}
