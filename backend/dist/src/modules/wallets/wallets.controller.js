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
exports.WalletsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const wallets_service_1 = require("./wallets.service");
const create_wallet_dto_1 = require("./dto/create-wallet.dto");
const transfer_dto_1 = require("./dto/transfer.dto");
const transaction_query_dto_1 = require("./dto/transaction-query.dto");
const wallet_ownership_guard_1 = require("./guards/wallet-ownership.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const user_entity_1 = require("../../database/entities/user.entity");
let WalletsController = class WalletsController {
    walletsService;
    constructor(walletsService) {
        this.walletsService = walletsService;
    }
    async createWallet(user, createWalletDto) {
        const wallet = await this.walletsService.createWallet(user.id, createWalletDto);
        return {
            message: 'Wallet created successfully',
            wallet: {
                id: wallet.id,
                currency: wallet.currency,
                balance: wallet.balance,
                isActive: wallet.isActive,
                createdAt: wallet.createdAt,
            },
        };
    }
    async getUserWallets(user) {
        const wallets = await this.walletsService.findUserWallets(user.id);
        return {
            message: 'Wallets retrieved successfully',
            wallets: wallets.map(wallet => ({
                id: wallet.id,
                currency: wallet.currency,
                balance: wallet.balance,
                isActive: wallet.isActive,
                createdAt: wallet.createdAt,
            })),
        };
    }
    async getWallet(id) {
        const wallet = await this.walletsService.findWalletById(id);
        return {
            message: 'Wallet retrieved successfully',
            wallet: {
                id: wallet.id,
                userId: wallet.userId,
                currency: wallet.currency,
                balance: wallet.balance,
                isActive: wallet.isActive,
                createdAt: wallet.createdAt,
                updatedAt: wallet.updatedAt,
            },
        };
    }
    async getWalletBalance(id) {
        const balanceInfo = await this.walletsService.getWalletBalance(id);
        return {
            message: 'Balance retrieved successfully',
            currency: balanceInfo.wallet.currency,
            totalBalance: balanceInfo.totalBalance,
            availableBalance: balanceInfo.balanceDetails?.availableBalance || balanceInfo.wallet.balance,
            lockedBalance: balanceInfo.balanceDetails?.lockedBalance || 0,
        };
    }
    async getTransactions(id, query) {
        const result = await this.walletsService.getTransactions(id, query);
        return {
            message: 'Transactions retrieved successfully',
            transactions: result.transactions.map(tx => ({
                id: tx.id,
                type: tx.type,
                amount: tx.amount,
                currency: tx.currency,
                status: tx.status,
                reference: tx.reference,
                description: tx.description,
                createdAt: tx.createdAt,
                metadata: tx.metadata,
            })),
            pagination: {
                total: result.total,
                page: result.page,
                limit: result.limit,
                hasNext: result.hasNext,
                hasPrev: result.hasPrev,
            },
        };
    }
    async transfer(user, transferDto) {
        const result = await this.walletsService.transfer(user.id, transferDto);
        return {
            message: 'Transfer completed successfully',
            transfer: {
                amount: transferDto.amount,
                fromWalletId: transferDto.fromWalletId,
                toWalletId: transferDto.toWalletId,
                sourceTransactionId: result.sourceTransaction.id,
                destinationTransactionId: result.destinationTransaction.id,
                reference: result.sourceTransaction.reference.replace('-OUT', ''),
                status: result.sourceTransaction.status,
            },
        };
    }
};
exports.WalletsController = WalletsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new wallet' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Wallet created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Wallet already exists for this currency' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User,
        create_wallet_dto_1.CreateWalletDto]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "createWallet", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all user wallets' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Wallets retrieved successfully' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "getUserWallets", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(wallet_ownership_guard_1.WalletOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Wallet ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Get wallet details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Wallet details retrieved' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not wallet owner' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Wallet not found' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "getWallet", null);
__decorate([
    (0, common_1.Get)(':id/balance'),
    (0, common_1.UseGuards)(wallet_ownership_guard_1.WalletOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Wallet ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Get wallet balance details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Balance retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not wallet owner' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Wallet not found' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "getWalletBalance", null);
__decorate([
    (0, common_1.Get)(':id/transactions'),
    (0, common_1.UseGuards)(wallet_ownership_guard_1.WalletOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Wallet ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Get wallet transactions' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Transactions retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not wallet owner' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Wallet not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, transaction_query_dto_1.TransactionQueryDto]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "getTransactions", null);
__decorate([
    (0, common_1.Post)('transfer'),
    (0, swagger_1.ApiOperation)({ summary: 'Transfer funds between wallets' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Transfer completed successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request - validation error or insufficient funds' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Wallet not found' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User,
        transfer_dto_1.TransferDto]),
    __metadata("design:returntype", Promise)
], WalletsController.prototype, "transfer", null);
exports.WalletsController = WalletsController = __decorate([
    (0, swagger_1.ApiTags)('Wallets'),
    (0, common_1.Controller)('wallets'),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [wallets_service_1.WalletsService])
], WalletsController);
//# sourceMappingURL=wallets.controller.js.map