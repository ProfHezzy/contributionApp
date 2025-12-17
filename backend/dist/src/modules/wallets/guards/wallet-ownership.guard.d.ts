import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Wallet } from '../../../database/entities/wallet.entity';
export declare class WalletOwnershipGuard implements CanActivate {
    private readonly walletRepository;
    constructor(walletRepository: Repository<Wallet>);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
