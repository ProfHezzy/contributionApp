"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../database/entities/user.entity");
const transaction_entity_1 = require("../../database/entities/transaction.entity");
let AdminService = class AdminService {
    userRepository;
    transactionRepository;
    dataSource;
    constructor(userRepository, transactionRepository, dataSource) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.dataSource = dataSource;
    }
    async getAllUsers(query) {
        const { page = 1, limit = 20, search } = query;
        const skip = (page - 1) * limit;
        const queryBuilder = this.userRepository.createQueryBuilder('user')
            .leftJoinAndSelect('user.profile', 'profile')
            .orderBy('user.createdAt', 'DESC')
            .skip(skip)
            .take(limit);
        if (search) {
            queryBuilder.where('user.email LIKE :search OR user.phone LIKE :search OR profile.firstName LIKE :search OR profile.lastName LIKE :search', { search: `%${search}%` });
        }
        const [users, total] = await queryBuilder.getManyAndCount();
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
    async getUserDetails(userId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['profile'],
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const { passwordHash, refreshToken, ...rest } = user;
        return rest;
    }
    async updateUserStatus(userId, isActive) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        user.isActive = isActive;
        await this.userRepository.save(user);
        return { message: `User ${isActive ? 'activated' : 'deactivated'} successfully` };
    }
    async getDashboardStats() {
        const totalUsers = await this.userRepository.count();
        const totalTransactions = await this.transactionRepository.count();
        const volumeResult = await this.transactionRepository
            .createQueryBuilder('transaction')
            .select('SUM(transaction.amount)', 'total')
            .where('transaction.status = :status', { status: transaction_entity_1.TransactionStatus.COMPLETED })
            .andWhere('transaction.amount > 0')
            .getRawOne();
        return {
            totalUsers,
            totalTransactions,
            totalVolume: Number(volumeResult?.total || 0),
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], AdminService);
//# sourceMappingURL=admin.service.js.map