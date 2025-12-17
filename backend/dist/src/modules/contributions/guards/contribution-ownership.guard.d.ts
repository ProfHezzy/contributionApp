import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Contribution } from '../../../database/entities/contribution.entity';
export declare class ContributionOwnershipGuard implements CanActivate {
    private readonly contributionRepository;
    constructor(contributionRepository: Repository<Contribution>);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
