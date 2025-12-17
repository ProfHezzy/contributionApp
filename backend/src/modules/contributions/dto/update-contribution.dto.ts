import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsBoolean, IsOptional, IsDateString, Min, Length, IsString } from 'class-validator';
import { ContributionFrequency } from '../../../database/enums';

export class UpdateContributionDto {
    @ApiPropertyOptional({
        description: 'Contribution amount',
        example: 150.00,
        minimum: 0.01,
    })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01, { message: 'Amount must be greater than 0' })
    amount?: number;

    @ApiPropertyOptional({
        description: 'End date for the contribution (ISO 8601)',
        example: '2025-12-31',
    })
    @IsOptional()
    @IsDateString()
    endDate?: string;

    @ApiPropertyOptional({
        description: 'Enable automatic debit from wallet',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    autoDebit?: boolean;
}
