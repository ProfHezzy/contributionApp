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
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const payment_gateway_service_1 = require("./services/payment-gateway.service");
const wallets_service_1 = require("../wallets/wallets.service");
const transaction_entity_1 = require("../../database/entities/transaction.entity");
let PaymentsService = class PaymentsService {
    paymentGateway;
    walletsService;
    dataSource;
    transactionRepository;
    constructor(paymentGateway, walletsService, dataSource, transactionRepository) {
        this.paymentGateway = paymentGateway;
        this.walletsService = walletsService;
        this.dataSource = dataSource;
        this.transactionRepository = transactionRepository;
    }
    async initializeDeposit(user, initializeDto) {
        const wallet = await this.walletsService.findWalletByUserId(user.id);
        if (!wallet) {
            throw new common_1.NotFoundException('User wallet not found');
        }
        const gatewayResponse = await this.paymentGateway.initializePayment(initializeDto.amount, user.email, {
            walletId: wallet.id,
            userId: user.id,
            type: 'deposit',
        });
        const transaction = this.transactionRepository.create({
            walletId: wallet.id,
            type: transaction_entity_1.TransactionType.DEPOSIT,
            amount: initializeDto.amount,
            currency: initializeDto.currency || 'NGN',
            status: transaction_entity_1.TransactionStatus.PENDING,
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
    async verifyTransaction(reference, user) {
        const transaction = await this.transactionRepository.findOne({
            where: { reference },
            relations: ['wallet'],
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (user && transaction.wallet.userId !== user.id) {
            throw new common_1.BadRequestException('Transaction does not belong to user');
        }
        if (transaction.status === transaction_entity_1.TransactionStatus.COMPLETED) {
            return { status: 'success', message: 'Transaction already completed' };
        }
        const verification = await this.paymentGateway.verifyTransaction(reference);
        if (verification.status === payment_gateway_service_1.PaymentStatus.SUCCESS) {
            await this.fulfillvalue(transaction);
            return { status: 'success', message: 'Transaction successful' };
        }
        else if (verification.status === payment_gateway_service_1.PaymentStatus.FAILED) {
            transaction.status = transaction_entity_1.TransactionStatus.FAILED;
            await this.transactionRepository.save(transaction);
            return { status: 'failed', message: 'Transaction failed' };
        }
        return { status: 'pending', message: 'Transaction still pending' };
    }
    async handleWebhook(event, data) {
        if (event === 'charge.success') {
            const reference = data.reference;
            const transaction = await this.transactionRepository.findOne({
                where: { reference },
            });
            if (transaction && transaction.status === transaction_entity_1.TransactionStatus.PENDING) {
                await this.fulfillvalue(transaction);
            }
        }
    }
    async fulfillvalue(transaction) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            transaction.status = transaction_entity_1.TransactionStatus.COMPLETED;
            await queryRunner.manager.save(transaction_entity_1.Transaction, transaction);
            await queryRunner.manager.increment('wallets', { id: transaction.walletId }, 'balance', Number(transaction.amount));
            await queryRunner.commitTransaction();
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [payment_gateway_service_1.PaymentGateway,
        wallets_service_1.WalletsService,
        typeorm_2.DataSource,
        typeorm_2.Repository])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map