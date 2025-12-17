import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Wallet } from '../../database/entities/wallet.entity';
import { WalletBalance } from '../../database/entities/wallet-balance.entity';
import { Transaction, TransactionType, TransactionStatus } from '../../database/entities/transaction.entity';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { randomBytes } from 'crypto';

@Injectable()
export class WalletsService {
    constructor(
        @InjectRepository(Wallet)
        private readonly walletRepository: Repository<Wallet>,
        @InjectRepository(WalletBalance)
        private readonly walletBalanceRepository: Repository<WalletBalance>,
        @InjectRepository(Transaction)
        private readonly transactionRepository: Repository<Transaction>,
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Create a new wallet for a user
     */
    async createWallet(userId: string, createWalletDto: CreateWalletDto): Promise<Wallet> {
        // Validate currency code (uppercase)
        const currency = createWalletDto.currency.toUpperCase();

        // Check if user already has a wallet with this currency
        const existingWallet = await this.walletRepository.findOne({
            where: { userId, currency },
        });

        if (existingWallet) {
            throw new ConflictException(`You already have a ${currency} wallet`);
        }

        // Create wallet and balance in a transaction
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Create wallet
            const wallet = this.walletRepository.create({
                userId,
                currency,
                balance: 0,
                isActive: true,
            });
            const savedWallet = await queryRunner.manager.save(wallet);

            // Create wallet balance
            const walletBalance = this.walletBalanceRepository.create({
                walletId: savedWallet.id,
                currency,
                availableBalance: 0,
                lockedBalance: 0,
            });
            await queryRunner.manager.save(walletBalance);

            await queryRunner.commitTransaction();
            return savedWallet;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Find wallet by ID
     */
    async findWalletById(walletId: string): Promise<Wallet> {
        const wallet = await this.walletRepository.findOne({
            where: { id: walletId },
            relations: ['balances'],
        });

        if (!wallet) {
            throw new NotFoundException('Wallet not found');
        }

        return wallet;
    }

    /**
     * Get all wallets for a user
     */
    async findUserWallets(userId: string): Promise<Wallet[]> {
        return this.walletRepository.find({
            where: { userId },
            relations: ['balances'],
            order: { createdAt: 'DESC' },
        });
    }

    /**
     * Find primary wallet by user ID (returns first active wallet)
     */
    async findWalletByUserId(userId: string): Promise<Wallet | null> {
        return this.walletRepository.findOne({
            where: { userId, isActive: true },
            relations: ['balances'],
        });
    }

    /**
     * Get wallet balance details
     */
    async getWalletBalance(walletId: string): Promise<{
        wallet: Wallet;
        balanceDetails: WalletBalance | null;
        totalBalance: number;
    }> {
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

    /**
     * Get wallet transactions with pagination
     */
    async getTransactions(
        walletId: string,
        query: TransactionQueryDto,
    ): Promise<{
        transactions: Transaction[];
        total: number;
        page: number;
        limit: number;
        hasNext: boolean;
        hasPrev: boolean;
    }> {
        const { page = 1, limit = 20, type, status } = query;
        const skip = (page - 1) * limit;

        const whereConditions: any = { walletId };
        if (type) whereConditions.type = type;
        if (status) whereConditions.status = status;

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

    /**
     * Transfer funds between wallets
     */
    async transfer(userId: string, transferDto: TransferDto): Promise<{
        sourceTransaction: Transaction;
        destinationTransaction: Transaction;
    }> {
        const { fromWalletId, toWalletId, amount, description } = transferDto;

        // Validate wallets are different
        if (fromWalletId === toWalletId) {
            throw new BadRequestException('Cannot transfer to the same wallet');
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Get both wallets with lock
            const sourceWallet = await queryRunner.manager.findOne(Wallet, {
                where: { id: fromWalletId },
                lock: { mode: 'pessimistic_write' },
            });

            const destinationWallet = await queryRunner.manager.findOne(Wallet, {
                where: { id: toWalletId },
                lock: { mode: 'pessimistic_write' },
            });

            if (!sourceWallet) {
                throw new NotFoundException('Source wallet not found');
            }

            if (!destinationWallet) {
                throw new NotFoundException('Destination wallet not found');
            }

            // Verify source wallet belongs to user
            if (sourceWallet.userId !== userId) {
                throw new BadRequestException('You do not own the source wallet');
            }

            // Verify both wallets are active
            if (!sourceWallet.isActive) {
                throw new BadRequestException('Source wallet is inactive');
            }

            if (!destinationWallet.isActive) {
                throw new BadRequestException('Destination wallet is inactive');
            }

            // Verify both wallets use the same currency
            if (sourceWallet.currency !== destinationWallet.currency) {
                throw new BadRequestException('Wallets must have the same currency for transfers');
            }

            // Check sufficient balance
            const sourceBalance = await queryRunner.manager.findOne(WalletBalance, {
                where: { walletId: fromWalletId },
            });

            const availableBalance = sourceBalance
                ? Number(sourceBalance.availableBalance)
                : Number(sourceWallet.balance);

            if (availableBalance < amount) {
                throw new BadRequestException('Insufficient funds');
            }

            // Generate unique reference
            const reference = this.generateReference();

            // Update source wallet balance
            await this.updateWalletBalance(
                queryRunner,
                sourceWallet,
                sourceBalance,
                -amount,
            );

            // Update destination wallet balance
            const destBalance = await queryRunner.manager.findOne(WalletBalance, {
                where: { walletId: toWalletId },
            });

            await this.updateWalletBalance(
                queryRunner,
                destinationWallet,
                destBalance,
                amount,
            );

            // Create transaction for source wallet (debit)
            const sourceTransaction = this.transactionRepository.create({
                walletId: fromWalletId,
                type: TransactionType.TRANSFER,
                amount: -amount, // Negative for debit
                currency: sourceWallet.currency,
                status: TransactionStatus.COMPLETED,
                reference: `${reference}-OUT`,
                description: description || 'Wallet transfer',
                fromWalletId,
                toWalletId,
                metadata: {
                    transferType: 'outgoing',
                    destinationWalletId: toWalletId,
                },
            });

            // Create transaction for destination wallet (credit)
            const destinationTransaction = this.transactionRepository.create({
                walletId: toWalletId,
                type: TransactionType.TRANSFER,
                amount: amount, // Positive for credit
                currency: destinationWallet.currency,
                status: TransactionStatus.COMPLETED,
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
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Update wallet balance (internal helper)
     */
    private async updateWalletBalance(
        queryRunner: any,
        wallet: Wallet,
        walletBalance: WalletBalance | null,
        amountChange: number,
    ): Promise<void> {
        // Update main wallet balance
        const newBalance = Number(wallet.balance) + amountChange;
        await queryRunner.manager.update(Wallet, wallet.id, {
            balance: newBalance,
        });

        // Update wallet balance if exists
        if (walletBalance) {
            const newAvailableBalance = Number(walletBalance.availableBalance) + amountChange;
            await queryRunner.manager.update(WalletBalance, walletBalance.id, {
                availableBalance: newAvailableBalance,
            });
        }
    }

    /**
     * Generate unique transaction reference
     */
    private generateReference(): string {
        const timestamp = Date.now();
        const random = randomBytes(4).toString('hex').toUpperCase();
        return `TXN-${timestamp}-${random}`;
    }
}
