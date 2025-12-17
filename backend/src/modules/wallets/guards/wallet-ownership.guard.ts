import { Injectable, CanActivate, ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet } from '../../../database/entities/wallet.entity';

@Injectable()
export class WalletOwnershipGuard implements CanActivate {
    constructor(
        @InjectRepository(Wallet)
        private readonly walletRepository: Repository<Wallet>,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const walletId = request.params.id;

        if (!user || !user.id) {
            throw new ForbiddenException('User not authenticated');
        }

        if (!walletId) {
            throw new ForbiddenException('Wallet ID not provided');
        }

        const wallet = await this.walletRepository.findOne({
            where: { id: walletId },
        });

        if (!wallet) {
            throw new NotFoundException('Wallet not found');
        }

        if (wallet.userId !== user.id) {
            throw new ForbiddenException('You do not have access to this wallet');
        }

        return true;
    }
}
