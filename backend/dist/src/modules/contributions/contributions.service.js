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
exports.ContributionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const contribution_entity_1 = require("../../database/entities/contribution.entity");
const enums_1 = require("../../database/enums");
const contribution_payment_entity_1 = require("../../database/entities/contribution-payment.entity");
const payout_entity_1 = require("../../database/entities/payout.entity");
const wallets_service_1 = require("../wallets/wallets.service");
const transaction_entity_1 = require("../../database/entities/transaction.entity");
let ContributionsService = class ContributionsService {
    contributionRepository;
    paymentRepository;
    payoutRepository;
    walletsService;
    dataSource;
    constructor(contributionRepository, paymentRepository, payoutRepository, walletsService, dataSource) {
        this.contributionRepository = contributionRepository;
        this.paymentRepository = paymentRepository;
        this.payoutRepository = payoutRepository;
        this.walletsService = walletsService;
        this.dataSource = dataSource;
    }
    async createContribution(userId, createDto) {
        const startDate = new Date(createDto.startDate);
        const endDate = createDto.endDate ? new Date(createDto.endDate) : null;
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        if (startDate < now) {
            throw new common_1.BadRequestException('Start date must be in the future or today');
        }
        if (endDate && endDate <= startDate) {
            throw new common_1.BadRequestException('End date must be after start date');
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const contribution = this.contributionRepository.create({
                userId,
                groupId: createDto.groupId,
                frequency: createDto.frequency,
                amount: createDto.amount,
                currency: createDto.currency,
                startDate,
                endDate: endDate || undefined,
                status: enums_1.ContributionStatus.ACTIVE,
                autoDebit: createDto.autoDebit || false,
                nextPaymentDate: startDate,
                totalPaid: 0,
            });
            const savedContribution = await queryRunner.manager.save(contribution_entity_1.Contribution, contribution);
            await this.generatePaymentSchedule(queryRunner, savedContribution);
            await queryRunner.commitTransaction();
            return savedContribution;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async findById(contributionId) {
        const contribution = await this.contributionRepository.findOne({
            where: { id: contributionId },
            relations: ['payments', 'payouts'],
        });
        if (!contribution) {
            throw new common_1.NotFoundException('Contribution not found');
        }
        return contribution;
    }
    async findUserContributions(userId, query) {
        const { page = 1, limit = 20, status, frequency, groupId } = query;
        const skip = (page - 1) * limit;
        const whereConditions = { userId };
        if (status)
            whereConditions.status = status;
        if (frequency)
            whereConditions.frequency = frequency;
        if (groupId)
            whereConditions.groupId = groupId;
        const [contributions, total] = await this.contributionRepository.findAndCount({
            where: whereConditions,
            order: { createdAt: 'DESC' },
            skip,
            take: limit,
        });
        return {
            contributions,
            total,
            page,
            limit,
            hasNext: skip + contributions.length < total,
            hasPrev: page > 1,
        };
    }
    async updateContribution(contributionId, updateDto) {
        const contribution = await this.findById(contributionId);
        if (contribution.status === enums_1.ContributionStatus.COMPLETED ||
            contribution.status === enums_1.ContributionStatus.CANCELLED) {
            throw new common_1.BadRequestException('Cannot update completed or cancelled contribution');
        }
        if (updateDto.endDate) {
            const endDate = new Date(updateDto.endDate);
            if (endDate <= contribution.startDate) {
                throw new common_1.BadRequestException('End date must be after start date');
            }
            contribution.endDate = endDate;
        }
        if (updateDto.amount !== undefined) {
            contribution.amount = updateDto.amount;
        }
        if (updateDto.autoDebit !== undefined) {
            contribution.autoDebit = updateDto.autoDebit;
        }
        return this.contributionRepository.save(contribution);
    }
    async pauseContribution(contributionId) {
        const contribution = await this.findById(contributionId);
        if (contribution.status !== enums_1.ContributionStatus.ACTIVE) {
            throw new common_1.BadRequestException('Only active contributions can be paused');
        }
        contribution.status = enums_1.ContributionStatus.PAUSED;
        return this.contributionRepository.save(contribution);
    }
    async resumeContribution(contributionId) {
        const contribution = await this.findById(contributionId);
        if (contribution.status !== enums_1.ContributionStatus.PAUSED) {
            throw new common_1.BadRequestException('Only paused contributions can be resumed');
        }
        contribution.status = enums_1.ContributionStatus.ACTIVE;
        return this.contributionRepository.save(contribution);
    }
    async cancelContribution(contributionId) {
        const contribution = await this.findById(contributionId);
        if (contribution.status === enums_1.ContributionStatus.COMPLETED ||
            contribution.status === enums_1.ContributionStatus.CANCELLED) {
            throw new common_1.BadRequestException('Contribution is already completed or cancelled');
        }
        contribution.status = enums_1.ContributionStatus.CANCELLED;
        return this.contributionRepository.save(contribution);
    }
    async recordPayment(userId, contributionId, paymentDto) {
        const contribution = await this.findById(contributionId);
        if (contribution.status !== enums_1.ContributionStatus.ACTIVE) {
            throw new common_1.BadRequestException('Can only make payments to active contributions');
        }
        const wallet = await this.walletsService.findWalletById(paymentDto.walletId);
        if (wallet.userId !== userId) {
            throw new common_1.BadRequestException('Wallet does not belong to you');
        }
        if (wallet.currency !== contribution.currency) {
            throw new common_1.BadRequestException('Wallet currency must match contribution currency');
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const transaction = queryRunner.manager.create(transaction_entity_1.Transaction, {
                walletId: paymentDto.walletId,
                type: transaction_entity_1.TransactionType.CONTRIBUTION,
                amount: -paymentDto.amount,
                currency: contribution.currency,
                status: transaction_entity_1.TransactionStatus.COMPLETED,
                reference: `CONTRIB-${Date.now()}`,
                description: `Contribution payment for ${contribution.frequency} contribution`,
                metadata: {
                    contributionId: contribution.id,
                },
            });
            const savedTransaction = await queryRunner.manager.save(transaction_entity_1.Transaction, transaction);
            await queryRunner.manager.decrement('wallets', { id: paymentDto.walletId }, 'balance', paymentDto.amount);
            let payment;
            if (paymentDto.paymentId) {
                const existingPayment = await queryRunner.manager.findOne(contribution_payment_entity_1.ContributionPayment, {
                    where: { id: paymentDto.paymentId },
                });
                if (!existingPayment) {
                    throw new common_1.NotFoundException('Scheduled payment not found');
                }
                existingPayment.status = contribution_payment_entity_1.PaymentStatus.PAID;
                existingPayment.paidDate = new Date();
                existingPayment.transactionId = savedTransaction.id;
                payment = existingPayment;
            }
            else {
                payment = this.paymentRepository.create({
                    contributionId: contribution.id,
                    transactionId: savedTransaction.id,
                    amount: paymentDto.amount,
                    dueDate: new Date(),
                    paidDate: new Date(),
                    status: contribution_payment_entity_1.PaymentStatus.PAID,
                    reminderSent: false,
                });
            }
            const savedPayment = await queryRunner.manager.save(payment);
            const newTotalPaid = Number(contribution.totalPaid) + paymentDto.amount;
            const nextPaymentDate = this.calculateNextPaymentDate(contribution.nextPaymentDate || contribution.startDate, contribution.frequency);
            await queryRunner.manager.update(contribution_entity_1.Contribution, contribution.id, {
                totalPaid: newTotalPaid,
                nextPaymentDate,
            });
            await queryRunner.commitTransaction();
            return savedPayment;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async getPaymentHistory(contributionId) {
        return this.paymentRepository.find({
            where: { contributionId },
            relations: ['transaction'],
            order: { dueDate: 'DESC' },
        });
    }
    async getPayoutHistory(contributionId) {
        return this.payoutRepository.find({
            where: { contributionId },
            relations: ['transaction'],
            order: { payoutDate: 'DESC' },
        });
    }
    async generatePaymentSchedule(queryRunner, contribution) {
        const payments = [];
        let currentDate = new Date(contribution.startDate);
        const endDate = contribution.endDate || this.getDefaultEndDate(contribution.startDate);
        let count = 0;
        const maxPayments = 100;
        while (currentDate <= endDate && count < maxPayments) {
            payments.push({
                contributionId: contribution.id,
                amount: contribution.amount,
                dueDate: new Date(currentDate),
                status: contribution_payment_entity_1.PaymentStatus.PENDING,
                reminderSent: false,
            });
            currentDate = this.calculateNextPaymentDate(currentDate, contribution.frequency);
            count++;
        }
        if (payments.length > 0) {
            await queryRunner.manager.insert(contribution_payment_entity_1.ContributionPayment, payments);
        }
    }
    calculateNextPaymentDate(currentDate, frequency) {
        const nextDate = new Date(currentDate);
        switch (frequency) {
            case enums_1.ContributionFrequency.DAILY:
                nextDate.setDate(nextDate.getDate() + 1);
                break;
            case enums_1.ContributionFrequency.WEEKLY:
                nextDate.setDate(nextDate.getDate() + 7);
                break;
            case enums_1.ContributionFrequency.BIWEEKLY:
                nextDate.setDate(nextDate.getDate() + 14);
                break;
            case enums_1.ContributionFrequency.MONTHLY:
                nextDate.setMonth(nextDate.getMonth() + 1);
                break;
            default:
                nextDate.setMonth(nextDate.getMonth() + 1);
                break;
        }
        return nextDate;
    }
    async processPayout(adminId, payoutDto) {
        const { groupId, recipientId, amount } = payoutDto;
        const recipientContribution = await this.contributionRepository.findOne({
            where: { groupId, userId: recipientId, status: enums_1.ContributionStatus.ACTIVE },
        });
        if (!recipientContribution) {
            throw new common_1.BadRequestException('Recipient does not have an active contribution in this group');
        }
        const totalCollected = await this.getGroupTotalCollected(groupId);
        const totalPaidOut = await this.getGroupTotalPaidOut(groupId);
        const availableBalance = totalCollected - totalPaidOut;
        if (availableBalance < amount) {
            throw new common_1.BadRequestException(`Insufficient group funds. Available: ${availableBalance}`);
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const wallet = await this.walletsService.findUserWallets(recipientId);
            const userWallet = wallet.find(w => w.currency === recipientContribution.currency);
            if (!userWallet) {
                throw new common_1.BadRequestException('Recipient does not have a wallet in the contribution currency');
            }
            const transaction = queryRunner.manager.create(transaction_entity_1.Transaction, {
                walletId: userWallet.id,
                type: transaction_entity_1.TransactionType.DEPOSIT,
                amount: amount,
                currency: recipientContribution.currency,
                status: transaction_entity_1.TransactionStatus.COMPLETED,
                reference: `PAYOUT-${Date.now()}`,
                description: payoutDto.description || `Group Payout for ${groupId}`,
                metadata: {
                    groupId,
                    contributionId: recipientContribution.id,
                },
            });
            const savedTransaction = await queryRunner.manager.save(transaction_entity_1.Transaction, transaction);
            await queryRunner.manager.increment('wallets', { id: userWallet.id }, 'balance', amount);
            const payout = this.payoutRepository.create({
                contributionId: recipientContribution.id,
                transactionId: savedTransaction.id,
                amount: amount,
                payoutDate: new Date(),
                status: payout_entity_1.PayoutStatus.COMPLETED,
                recipientUserId: recipientId,
                processedAt: new Date(),
            });
            const savedPayout = await queryRunner.manager.save(payout_entity_1.Payout, payout);
            await queryRunner.commitTransaction();
            return savedPayout;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async getGroupTotalCollected(groupId) {
        const result = await this.contributionRepository
            .createQueryBuilder('contribution')
            .where('contribution.groupId = :groupId', { groupId })
            .select('SUM(contribution.totalPaid)', 'total')
            .getRawOne();
        return Number(result.total) || 0;
    }
    async getGroupTotalPaidOut(groupId) {
        const result = await this.payoutRepository
            .createQueryBuilder('payout')
            .leftJoin('payout.contribution', 'contribution')
            .where('contribution.groupId = :groupId', { groupId })
            .andWhere('payout.status = :status', { status: payout_entity_1.PayoutStatus.COMPLETED })
            .select('SUM(payout.amount)', 'total')
            .getRawOne();
        return Number(result.total) || 0;
    }
    getDefaultEndDate(startDate) {
        const endDate = new Date(startDate);
        endDate.setFullYear(endDate.getFullYear() + 1);
        return endDate;
    }
};
exports.ContributionsService = ContributionsService;
exports.ContributionsService = ContributionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(contribution_entity_1.Contribution)),
    __param(1, (0, typeorm_1.InjectRepository)(contribution_payment_entity_1.ContributionPayment)),
    __param(2, (0, typeorm_1.InjectRepository)(payout_entity_1.Payout)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        wallets_service_1.WalletsService,
        typeorm_2.DataSource])
], ContributionsService);
//# sourceMappingURL=contributions.service.js.map