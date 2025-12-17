import { AdminService } from './admin.service';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { UserRole } from '../../database/enums';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getAllUsers(query: AdminUserQueryDto): Promise<{
        users: {
            email: string;
            phone?: string;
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
        role: UserRole;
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
    updateUserStatus(userId: string, updateDto: UpdateUserStatusDto): Promise<{
        message: string;
    }>;
    getDashboardStats(): Promise<{
        totalUsers: number;
        totalTransactions: number;
        totalVolume: number;
    }>;
}
