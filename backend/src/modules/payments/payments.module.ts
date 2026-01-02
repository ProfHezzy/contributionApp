import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { PaymentGateway } from './services/payment-gateway.service';
import { MockPaymentGateway } from './services/mock-gateway.service';
import { WalletsModule } from '../wallets/wallets.module';
import { Transaction } from '../../database/entities/transaction.entity';
import { PaymentMethodsModule } from '../payment-methods/payment-methods.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Transaction]),
        WalletsModule,
        PaymentMethodsModule,
    ],
    controllers: [PaymentsController],
    providers: [
        PaymentsService,
        {
            provide: PaymentGateway,
            useClass: MockPaymentGateway, // Swap this for PaystackPaymentGateway later
        },
    ],
    exports: [PaymentsService],
})
export class PaymentsModule { }
