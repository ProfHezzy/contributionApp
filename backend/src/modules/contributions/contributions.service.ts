import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Contribution } from '../../database/entities/contribution.entity';
import { ContributionStatus, ContributionFrequency } from '../../database/enums';
import { ContributionPayment, PaymentStatus } from '../../database/entities/contribution-payment.entity';
import { Payout, PayoutStatus } from '../../database/entities/payout.entity';
import { WalletsService } from '../wallets/wallets.service';
import { Transaction, TransactionType, TransactionStatus } from '../../database/entities/transaction.entity';
import { CreateContributionDto } from './dto/create-contribution.dto';
import { UpdateContributionDto } from './dto/update-contribution.dto';
import { MakePaymentDto } from './dto/make-payment.dto';
import { ContributionQueryDto } from './dto/contribution-query.dto';
import { CreatePayoutDto } from './dto/create-payout.dto';

@Injectable()
export class ContributionsService {
    constructor(
        @InjectRepository(Contribution)
        private readonly contributionRepository: Repository<Contribution>,
        @InjectRepository(ContributionPayment)
        private readonly paymentRepository: Repository<ContributionPayment>,
        @InjectRepository(Payout)
        private readonly payoutRepository: Repository<Payout>,
        private readonly walletsService: WalletsService,
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Create a new contribution with payment schedule
     */
    async createContribution(userId: string, createDto: CreateContributionDto): Promise<Contribution> {
        const startDate = new Date(createDto.startDate);
        const endDate = createDto.endDate ? new Date(createDto.endDate) : null;
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        // Validate dates
        if (startDate < now) {
            throw new BadRequestException('Start date must be in the future or today');
        }

        if (endDate && endDate <= startDate) {
            throw new BadRequestException('End date must be after start date');
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Create contribution
            const contribution = this.contributionRepository.create({
                userId,
                groupId: createDto.groupId,
                frequency: createDto.frequency,
                amount: createDto.amount,
                currency: createDto.currency,
                startDate,
                endDate: endDate || undefined,
                status: ContributionStatus.ACTIVE,
                autoDebit: createDto.autoDebit || false,
                nextPaymentDate: startDate,
                totalPaid: 0,
            });

            const savedContribution = await queryRunner.manager.save(Contribution, contribution);

            // Generate payment schedule
            await this.generatePaymentSchedule(queryRunner, savedContribution);

            await queryRunner.commitTransaction();
            return savedContribution;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Find contribution by ID with relations
     */
    async findById(contributionId: string): Promise<Contribution> {
        const contribution = await this.contributionRepository.findOne({
            where: { id: contributionId },
            relations: ['payments', 'payouts'],
        });

        if (!contribution) {
            throw new NotFoundException('Contribution not found');
        }

        return contribution;
    }

    /**
     * Get all contributions for a user with filters
     */
    async findUserContributions(
        userId: string,
        query: ContributionQueryDto,
    ): Promise<{
        contributions: Contribution[];
        total: number;
        page: number;
        limit: number;
        hasNext: boolean;
        hasPrev: boolean;
    }> {
        const { page = 1, limit = 20, status, frequency, groupId } = query;
        const skip = (page - 1) * limit;

        const whereConditions: any = { userId };
        if (status) whereConditions.status = status;
        if (frequency) whereConditions.frequency = frequency;
        if (groupId) whereConditions.groupId = groupId;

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

    /**
     * Update contribution details
     */
    async updateContribution(
        contributionId: string,
        updateDto: UpdateContributionDto,
    ): Promise<Contribution> {
        const contribution = await this.findById(contributionId);

        if (contribution.status === ContributionStatus.COMPLETED ||
            contribution.status === ContributionStatus.CANCELLED) {
            throw new BadRequestException('Cannot update completed or cancelled contribution');
        }

        if (updateDto.endDate) {
            const endDate = new Date(updateDto.endDate);
            if (endDate <= contribution.startDate) {
                throw new BadRequestException('End date must be after start date');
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

    /**
     * Pause an active contribution
     */
    async pauseContribution(contributionId: string): Promise<Contribution> {
        const contribution = await this.findById(contributionId);

        if (contribution.status !== ContributionStatus.ACTIVE) {
            throw new BadRequestException('Only active contributions can be paused');
        }

        contribution.status = ContributionStatus.PAUSED;
        return this.contributionRepository.save(contribution);
    }

    /**
     * Resume a paused contribution
     */
    async resumeContribution(contributionId: string): Promise<Contribution> {
        const contribution = await this.findById(contributionId);

        if (contribution.status !== ContributionStatus.PAUSED) {
            throw new BadRequestException('Only paused contributions can be resumed');
        }

        contribution.status = ContributionStatus.ACTIVE;
        return this.contributionRepository.save(contribution);
    }

    /**
     * Cancel a contribution
     */
    async cancelContribution(contributionId: string): Promise<Contribution> {
        const contribution = await this.findById(contributionId);

        if (contribution.status === ContributionStatus.COMPLETED ||
            contribution.status === ContributionStatus.CANCELLED) {
            throw new BadRequestException('Contribution is already completed or cancelled');
        }

        contribution.status = ContributionStatus.CANCELLED;
        return this.contributionRepository.save(contribution);
    }

    /**
     * Record a manual payment for a contribution
     */
    async recordPayment(
        userId: string,
        contributionId: string,
        paymentDto: MakePaymentDto,
    ): Promise<ContributionPayment> {
        const contribution = await this.findById(contributionId);

        if (contribution.status !== ContributionStatus.ACTIVE) {
            throw new BadRequestException('Can only make payments to active contributions');
        }

        // Verify wallet belongs to user and has same currency
        const wallet = await this.walletsService.findWalletById(paymentDto.walletId);
        if (wallet.userId !== userId) {
            throw new BadRequestException('Wallet does not belong to you');
        }

        if (wallet.currency !== contribution.currency) {
            throw new BadRequestException('Wallet currency must match contribution currency');
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Create transaction to debit wallet
            // Create transaction to debit wallet
            const transaction = queryRunner.manager.create(Transaction, {
                walletId: paymentDto.walletId,
                type: TransactionType.CONTRIBUTION,
                amount: -paymentDto.amount, // Negative for debit
                currency: contribution.currency,
                status: TransactionStatus.COMPLETED,
                reference: `CONTRIB-${Date.now()}`,
                description: `Contribution payment for ${contribution.frequency} contribution`,
                metadata: {
                    contributionId: contribution.id,
                },
            });

            const savedTransaction = await queryRunner.manager.save(Transaction, transaction);

            // Update wallet balance
            await queryRunner.manager.decrement(
                'wallets',
                { id: paymentDto.walletId },
                'balance',
                paymentDto.amount,
            );

            // Create or update payment record
            let payment: ContributionPayment;

            if (paymentDto.paymentId) {
                // Mark scheduled payment as paid
                const existingPayment = await queryRunner.manager.findOne(ContributionPayment, {
                    where: { id: paymentDto.paymentId },
                });

                if (!existingPayment) {
                    throw new NotFoundException('Scheduled payment not found');
                }

                existingPayment.status = PaymentStatus.PAID;
                existingPayment.paidDate = new Date();
                existingPayment.transactionId = savedTransaction.id;
                payment = existingPayment;
            } else {
                // Create new payment record
                payment = this.paymentRepository.create({
                    contributionId: contribution.id,
                    transactionId: savedTransaction.id,
                    amount: paymentDto.amount,
                    dueDate: new Date(),
                    paidDate: new Date(),
                    status: PaymentStatus.PAID,
                    reminderSent: false,
                });
            }

            const savedPayment = await queryRunner.manager.save(payment);

            // Update contribution total paid and next payment date
            const newTotalPaid = Number(contribution.totalPaid) + paymentDto.amount;
            const nextPaymentDate = this.calculateNextPaymentDate(
                contribution.nextPaymentDate || contribution.startDate,
                contribution.frequency,
            );

            await queryRunner.manager.update(Contribution, contribution.id, {
                totalPaid: newTotalPaid,
                nextPaymentDate,
            });

            await queryRunner.commitTransaction();
            return savedPayment;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Get payment history for a contribution
     */
    async getPaymentHistory(contributionId: string): Promise<ContributionPayment[]> {
        return this.paymentRepository.find({
            where: { contributionId },
            relations: ['transaction'],
            order: { dueDate: 'DESC' },
        });
    }

    /**
     * Get payout history for a contribution
     */
    async getPayoutHistory(contributionId: string): Promise<Payout[]> {
        return this.payoutRepository.find({
            where: { contributionId },
            relations: ['transaction'],
            order: { payoutDate: 'DESC' },
        });
    }

    /**
     * Generate payment schedule for a contribution
     */
    private async generatePaymentSchedule(
        queryRunner: any,
        contribution: Contribution,
    ): Promise<void> {
        const payments: Partial<ContributionPayment>[] = [];
        let currentDate = new Date(contribution.startDate);
        const endDate = contribution.endDate || this.getDefaultEndDate(contribution.startDate);
        let count = 0;
        const maxPayments = 100; // Safety limit

        while (currentDate <= endDate && count < maxPayments) {
            payments.push({
                contributionId: contribution.id,
                amount: contribution.amount,
                dueDate: new Date(currentDate),
                status: PaymentStatus.PENDING,
                reminderSent: false,
            });

            currentDate = this.calculateNextPaymentDate(currentDate, contribution.frequency);
            count++;
        }

        if (payments.length > 0) {
            await queryRunner.manager.insert(ContributionPayment, payments);
        }
    }

    /**
     * Calculate next payment date based on frequency
     */
    private calculateNextPaymentDate(currentDate: Date, frequency: ContributionFrequency): Date {
        const nextDate = new Date(currentDate);

        switch (frequency) {
            case ContributionFrequency.DAILY:
                nextDate.setDate(nextDate.getDate() + 1);
                break;
            case ContributionFrequency.WEEKLY:
                nextDate.setDate(nextDate.getDate() + 7);
                break;
            case ContributionFrequency.BIWEEKLY:
                nextDate.setDate(nextDate.getDate() + 14);
                break;
            case ContributionFrequency.MONTHLY:
                nextDate.setMonth(nextDate.getMonth() + 1);
                break;
            default:
                // Custom frequency - default to monthly
                nextDate.setMonth(nextDate.getMonth() + 1);
                break;
        }

        return nextDate;
    }

    /**
     * Process a payout for a group member
     */
    async processPayout(
        adminId: string,
        payoutDto: CreatePayoutDto,
    ): Promise<Payout> {
        const { groupId, recipientId, amount } = payoutDto;

        // Verify recipient has a contribution record in this group
        const recipientContribution = await this.contributionRepository.findOne({
            where: { groupId, userId: recipientId, status: ContributionStatus.ACTIVE },
        });

        if (!recipientContribution) {
            throw new BadRequestException('Recipient does not have an active contribution in this group');
        }

        // Calculate available pool
        const totalCollected = await this.getGroupTotalCollected(groupId);
        const totalPaidOut = await this.getGroupTotalPaidOut(groupId);
        const availableBalance = totalCollected - totalPaidOut;

        if (availableBalance < amount) {
            throw new BadRequestException(`Insufficient group funds. Available: ${availableBalance}`);
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Credit recipient wallet
            const wallet = await this.walletsService.findUserWallets(recipientId);
            const userWallet = wallet.find(w => w.currency === recipientContribution.currency);

            if (!userWallet) {
                throw new BadRequestException('Recipient does not have a wallet in the contribution currency');
            }

            // Create transaction (Credit)
            const transaction = queryRunner.manager.create(Transaction, {
                walletId: userWallet.id,
                type: TransactionType.DEPOSIT, // Treating payout as a deposit/credit
                amount: amount,
                currency: recipientContribution.currency,
                status: TransactionStatus.COMPLETED,
                reference: `PAYOUT-${Date.now()}`,
                description: payoutDto.description || `Group Payout for ${groupId}`,
                metadata: {
                    groupId,
                    contributionId: recipientContribution.id,
                },
            });

            const savedTransaction = await queryRunner.manager.save(Transaction, transaction);

            // Update wallet balance
            await queryRunner.manager.increment(
                'wallets',
                { id: userWallet.id },
                'balance',
                amount,
            );

            // Create Payout record
            const payout = this.payoutRepository.create({
                contributionId: recipientContribution.id,
                transactionId: savedTransaction.id,
                amount: amount,
                payoutDate: new Date(),
                status: PayoutStatus.COMPLETED,
                recipientUserId: recipientId,
                processedAt: new Date(),
            });

            const savedPayout = await queryRunner.manager.save(Payout, payout);

            await queryRunner.commitTransaction();
            return savedPayout;

        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Get total collected funds for a group
     */
    private async getGroupTotalCollected(groupId: string): Promise<number> {
        const result = await this.contributionRepository
            .createQueryBuilder('contribution')
            .where('contribution.groupId = :groupId', { groupId })
            .select('SUM(contribution.totalPaid)', 'total')
            .getRawOne();

        return Number(result.total) || 0;
    }

    /**
     * Get total paid out funds for a group
     */
    private async getGroupTotalPaidOut(groupId: string): Promise<number> {
        // Payouts are linked to contributions, which are linked to groups
        const result = await this.payoutRepository
            .createQueryBuilder('payout')
            .leftJoin('payout.contribution', 'contribution')
            .where('contribution.groupId = :groupId', { groupId })
            .andWhere('payout.status = :status', { status: PayoutStatus.COMPLETED })
            .select('SUM(payout.amount)', 'total')
            .getRawOne();

        return Number(result.total) || 0;
    }

    /**
     * Get default end date (1 year from start)
     */
    private getDefaultEndDate(startDate: Date): Date {
        const endDate = new Date(startDate);
        endDate.setFullYear(endDate.getFullYear() + 1);
        return endDate;
    }
}
