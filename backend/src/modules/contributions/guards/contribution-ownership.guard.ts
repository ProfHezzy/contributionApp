import { Injectable, CanActivate, ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contribution } from '../../../database/entities/contribution.entity';

@Injectable()
export class ContributionOwnershipGuard implements CanActivate {
    constructor(
        @InjectRepository(Contribution)
        private readonly contributionRepository: Repository<Contribution>,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const contributionId = request.params.id;

        if (!user || !user.id) {
            throw new ForbiddenException('User not authenticated');
        }

        if (!contributionId) {
            throw new ForbiddenException('Contribution ID not provided');
        }

        const contribution = await this.contributionRepository.findOne({
            where: { id: contributionId },
        });

        if (!contribution) {
            throw new NotFoundException('Contribution not found');
        }

        if (contribution.userId !== user.id) {
            throw new ForbiddenException('You do not have access to this contribution');
        }

        return true;
    }
}
