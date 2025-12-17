import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WalletsController } from './wallets.controller';
import { WalletsService } from './wallets.service';
import { Wallet } from '../../database/entities/wallet.entity';
import { WalletBalance } from '../../database/entities/wallet-balance.entity';
import { Transaction } from '../../database/entities/transaction.entity';
import { WalletOwnershipGuard } from './guards/wallet-ownership.guard';

@Module({
    imports: [
        TypeOrmModule.forFeature([Wallet, WalletBalance, Transaction]),
    ],
    controllers: [WalletsController],
    providers: [WalletsService, WalletOwnershipGuard],
    exports: [WalletsService],
})
export class WalletsModule { }
