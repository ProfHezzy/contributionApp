import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, Max, IsEnum, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { ContributionStatus, ContributionFrequency } from '../../../database/enums';

export class ContributionQueryDto {
    @ApiPropertyOptional({
        description: 'Page number',
        example: 1,
        minimum: 1,
        default: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @ApiPropertyOptional({
        description: 'Items per page',
        example: 20,
        minimum: 1,
        maximum: 100,
        default: 20,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number = 20;

    @ApiPropertyOptional({
        description: 'Filter by contribution status',
        enum: ContributionStatus,
    })
    @IsOptional()
    @IsEnum(ContributionStatus)
    status?: ContributionStatus;

    @ApiPropertyOptional({
        description: 'Filter by contribution frequency',
        enum: ContributionFrequency,
    })
    @IsOptional()
    @IsEnum(ContributionFrequency)
    frequency?: ContributionFrequency;

    @ApiPropertyOptional({
        description: 'Filter by group ID',
        example: '550e8400-e29b-41d4-a716-446655440000',
    })
    @IsOptional()
    @IsUUID()
    groupId?: string;
}
