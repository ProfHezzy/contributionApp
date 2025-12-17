import { Injectable, BadRequestException, NotFoundException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { PaymentGateway, PaymentStatus } from './services/payment-gateway.service';
import { InitializePaymentDto } from './dto/initialize-payment.dto';
import { WalletsService } from '../wallets/wallets.service';
import { Transaction, TransactionType, TransactionStatus } from '../../database/entities/transaction.entity';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class PaymentsService {
    constructor(
        private readonly paymentGateway: PaymentGateway,
        private readonly walletsService: WalletsService,
        private readonly dataSource: DataSource,
        @InjectRepository(Transaction)
        private readonly transactionRepository: Repository<Transaction>,
    ) { }

    /**
     * Initialize a deposit (funding wallet)
     */
    async initializeDeposit(user: User, initializeDto: InitializePaymentDto) {
        // 1. Get user wallet to ensure it exists
        const wallet = await this.walletsService.findWalletByUserId(user.id);
        if (!wallet) {
            throw new NotFoundException('User wallet not found');
        }

        // 2. Initialize payment with gateway
        const gatewayResponse = await this.paymentGateway.initializePayment(
            initializeDto.amount,
            user.email,
            {
                walletId: wallet.id,
                userId: user.id,
                type: 'deposit',
            },
        );

        // 3. Create pending transaction
        const transaction = this.transactionRepository.create({
            walletId: wallet.id,
            type: TransactionType.DEPOSIT,
            amount: initializeDto.amount,
            currency: initializeDto.currency || 'NGN',
            status: TransactionStatus.PENDING,
            reference: gatewayResponse.reference,
            description: `Deposit via ${initializeDto.channel || 'gateway'}`,
            metadata: {
                gatewayRef: gatewayResponse.reference,
                authorizationUrl: gatewayResponse.authorizationUrl,
            },
        });

        await this.transactionRepository.save(transaction);

        return {
            authorizationUrl: gatewayResponse.authorizationUrl,
            reference: gatewayResponse.reference,
            accessCode: gatewayResponse.accessCode,
        };
    }

    /**
     * Verify a transaction manually
     */
    async verifyTransaction(reference: string, user?: User) {
        const transaction = await this.transactionRepository.findOne({
            where: { reference },
            relations: ['wallet'],
        });

        if (!transaction) {
            throw new NotFoundException('Transaction not found');
        }

        if (user && transaction.wallet.userId !== user.id) {
            // Only owner can verify (or admin)
            throw new BadRequestException('Transaction does not belong to user');
        }

        if (transaction.status === TransactionStatus.COMPLETED) {
            return { status: 'success', message: 'Transaction already completed' };
        }

        // Verify with gateway
        const verification = await this.paymentGateway.verifyTransaction(reference);

        if (verification.status === PaymentStatus.SUCCESS) {
            // Fulfill value
            await this.fulfillvalue(transaction);
            return { status: 'success', message: 'Transaction successful' };
        } else if (verification.status === PaymentStatus.FAILED) {
            transaction.status = TransactionStatus.FAILED;
            await this.transactionRepository.save(transaction);
            return { status: 'failed', message: 'Transaction failed' };
        }

        return { status: 'pending', message: 'Transaction still pending' };
    }

    /**
     * Handle Webhook (Async updates)
     */
    async handleWebhook(event: string, data: any) {
        // Implementation depends on specific gateway payload structure
        // This is a generic handler pattern
        if (event === 'charge.success') {
            const reference = data.reference;

            const transaction = await this.transactionRepository.findOne({
                where: { reference },
            });

            if (transaction && transaction.status === TransactionStatus.PENDING) {
                await this.fulfillvalue(transaction);
            }
        }
    }

    /**
     * Fulfill value (Credit wallet) - Atomic Transaction
     */
    private async fulfillvalue(transaction: Transaction) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Update transaction status
            transaction.status = TransactionStatus.COMPLETED;
            await queryRunner.manager.save(Transaction, transaction);

            // Credit wallet
            await queryRunner.manager.increment(
                'wallets',
                { id: transaction.walletId },
                'balance',
                Number(transaction.amount) // Ensure number
            );

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
}
