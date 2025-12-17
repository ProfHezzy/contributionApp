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
exports.WalletsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const wallet_entity_1 = require("../../database/entities/wallet.entity");
const wallet_balance_entity_1 = require("../../database/entities/wallet-balance.entity");
const transaction_entity_1 = require("../../database/entities/transaction.entity");
const crypto_1 = require("crypto");
let WalletsService = class WalletsService {
    walletRepository;
    walletBalanceRepository;
    transactionRepository;
    dataSource;
    constructor(walletRepository, walletBalanceRepository, transactionRepository, dataSource) {
        this.walletRepository = walletRepository;
        this.walletBalanceRepository = walletBalanceRepository;
        this.transactionRepository = transactionRepository;
        this.dataSource = dataSource;
    }
    async createWallet(userId, createWalletDto) {
        const currency = createWalletDto.currency.toUpperCase();
        const existingWallet = await this.walletRepository.findOne({
            where: { userId, currency },
        });
        if (existingWallet) {
            throw new common_1.ConflictException(`You already have a ${currency} wallet`);
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const wallet = this.walletRepository.create({
                userId,
                currency,
                balance: 0,
                isActive: true,
            });
            const savedWallet = await queryRunner.manager.save(wallet);
            const walletBalance = this.walletBalanceRepository.create({
                walletId: savedWallet.id,
                currency,
                availableBalance: 0,
                lockedBalance: 0,
            });
            await queryRunner.manager.save(walletBalance);
            await queryRunner.commitTransaction();
            return savedWallet;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async findWalletById(walletId) {
        const wallet = await this.walletRepository.findOne({
            where: { id: walletId },
            relations: ['balances'],
        });
        if (!wallet) {
            throw new common_1.NotFoundException('Wallet not found');
        }
        return wallet;
    }
    async findUserWallets(userId) {
        return this.walletRepository.find({
            where: { userId },
            relations: ['balances'],
            order: { createdAt: 'DESC' },
        });
    }
    async findWalletByUserId(userId) {
        return this.walletRepository.findOne({
            where: { userId, isActive: true },
            relations: ['balances'],
        });
    }
    async getWalletBalance(walletId) {
        const wallet = await this.findWalletById(walletId);
        const balanceDetails = await this.walletBalanceRepository.findOne({
            where: { walletId },
        });
        const totalBalance = balanceDetails
            ? Number(balanceDetails.availableBalance) + Number(balanceDetails.lockedBalance)
            : Number(wallet.balance);
        return {
            wallet,
            balanceDetails,
            totalBalance,
        };
    }
    async getTransactions(walletId, query) {
        const { page = 1, limit = 20, type, status } = query;
        const skip = (page - 1) * limit;
        const whereConditions = { walletId };
        if (type)
            whereConditions.type = type;
        if (status)
            whereConditions.status = status;
        const [transactions, total] = await this.transactionRepository.findAndCount({
            where: whereConditions,
            order: { createdAt: 'DESC' },
            skip,
            take: limit,
        });
        return {
            transactions,
            total,
            page,
            limit,
            hasNext: skip + transactions.length < total,
            hasPrev: page > 1,
        };
    }
    async transfer(userId, transferDto) {
        const { fromWalletId, toWalletId, amount, description } = transferDto;
        if (fromWalletId === toWalletId) {
            throw new common_1.BadRequestException('Cannot transfer to the same wallet');
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const sourceWallet = await queryRunner.manager.findOne(wallet_entity_1.Wallet, {
                where: { id: fromWalletId },
                lock: { mode: 'pessimistic_write' },
            });
            const destinationWallet = await queryRunner.manager.findOne(wallet_entity_1.Wallet, {
                where: { id: toWalletId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!sourceWallet) {
                throw new common_1.NotFoundException('Source wallet not found');
            }
            if (!destinationWallet) {
                throw new common_1.NotFoundException('Destination wallet not found');
            }
            if (sourceWallet.userId !== userId) {
                throw new common_1.BadRequestException('You do not own the source wallet');
            }
            if (!sourceWallet.isActive) {
                throw new common_1.BadRequestException('Source wallet is inactive');
            }
            if (!destinationWallet.isActive) {
                throw new common_1.BadRequestException('Destination wallet is inactive');
            }
            if (sourceWallet.currency !== destinationWallet.currency) {
                throw new common_1.BadRequestException('Wallets must have the same currency for transfers');
            }
            const sourceBalance = await queryRunner.manager.findOne(wallet_balance_entity_1.WalletBalance, {
                where: { walletId: fromWalletId },
            });
            const availableBalance = sourceBalance
                ? Number(sourceBalance.availableBalance)
                : Number(sourceWallet.balance);
            if (availableBalance < amount) {
                throw new common_1.BadRequestException('Insufficient funds');
            }
            const reference = this.generateReference();
            await this.updateWalletBalance(queryRunner, sourceWallet, sourceBalance, -amount);
            const destBalance = await queryRunner.manager.findOne(wallet_balance_entity_1.WalletBalance, {
                where: { walletId: toWalletId },
            });
            await this.updateWalletBalance(queryRunner, destinationWallet, destBalance, amount);
            const sourceTransaction = this.transactionRepository.create({
                walletId: fromWalletId,
                type: transaction_entity_1.TransactionType.TRANSFER,
                amount: -amount,
                currency: sourceWallet.currency,
                status: transaction_entity_1.TransactionStatus.COMPLETED,
                reference: `${reference}-OUT`,
                description: description || 'Wallet transfer',
                fromWalletId,
                toWalletId,
                metadata: {
                    transferType: 'outgoing',
                    destinationWalletId: toWalletId,
                },
            });
            const destinationTransaction = this.transactionRepository.create({
                walletId: toWalletId,
                type: transaction_entity_1.TransactionType.TRANSFER,
                amount: amount,
                currency: destinationWallet.currency,
                status: transaction_entity_1.TransactionStatus.COMPLETED,
                reference: `${reference}-IN`,
                description: description || 'Wallet transfer',
                fromWalletId,
                toWalletId,
                metadata: {
                    transferType: 'incoming',
                    sourceWalletId: fromWalletId,
                },
            });
            const savedSourceTx = await queryRunner.manager.save(sourceTransaction);
            const savedDestTx = await queryRunner.manager.save(destinationTransaction);
            await queryRunner.commitTransaction();
            return {
                sourceTransaction: savedSourceTx,
                destinationTransaction: savedDestTx,
            };
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async updateWalletBalance(queryRunner, wallet, walletBalance, amountChange) {
        const newBalance = Number(wallet.balance) + amountChange;
        await queryRunner.manager.update(wallet_entity_1.Wallet, wallet.id, {
            balance: newBalance,
        });
        if (walletBalance) {
            const newAvailableBalance = Number(walletBalance.availableBalance) + amountChange;
            await queryRunner.manager.update(wallet_balance_entity_1.WalletBalance, walletBalance.id, {
                availableBalance: newAvailableBalance,
            });
        }
    }
    generateReference() {
        const timestamp = Date.now();
        const random = (0, crypto_1.randomBytes)(4).toString('hex').toUpperCase();
        return `TXN-${timestamp}-${random}`;
    }
};
exports.WalletsService = WalletsService;
exports.WalletsService = WalletsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(wallet_entity_1.Wallet)),
    __param(1, (0, typeorm_1.InjectRepository)(wallet_balance_entity_1.WalletBalance)),
    __param(2, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], WalletsService);
//# sourceMappingURL=wallets.service.js.map