import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContributionsController } from './contributions.controller';
import { ContributionsService } from './contributions.service';
import { Contribution } from '../../database/entities/contribution.entity';
import { ContributionPayment } from '../../database/entities/contribution-payment.entity';
import { Payout } from '../../database/entities/payout.entity';
import { ContributionOwnershipGuard } from './guards/contribution-ownership.guard';
import { WalletsModule } from '../wallets/wallets.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Contribution, ContributionPayment, Payout]),
        WalletsModule,
    ],
    controllers: [ContributionsController],
    providers: [ContributionsService, ContributionOwnershipGuard],
    exports: [ContributionsService],
})
export class ContributionsModule { }
