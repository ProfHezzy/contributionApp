import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsString, IsBoolean, IsOptional, IsDateString, IsUUID, Min, Length, ValidateIf } from 'class-validator';
import { ContributionFrequency } from '../../../database/enums';

export class CreateContributionDto {
    @ApiProperty({
        description: 'Contribution frequency',
        enum: ContributionFrequency,
        example: ContributionFrequency.MONTHLY,
    })
    @IsEnum(ContributionFrequency)
    frequency: ContributionFrequency;

    @ApiProperty({
        description: 'Contribution amount',
        example: 100.00,
        minimum: 0.01,
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01, { message: 'Amount must be greater than 0' })
    amount: number;

    @ApiProperty({
        description: 'ISO 4217 currency code',
        example: 'USD',
        minLength: 3,
        maxLength: 3,
    })
    @IsString()
    @Length(3, 3, { message: 'Currency code must be exactly 3 characters' })
    currency: string;

    @ApiProperty({
        description: 'Start date for the contribution (ISO 8601)',
        example: '2025-01-01',
    })
    @IsDateString()
    startDate: string;

    @ApiPropertyOptional({
        description: 'End date for the contribution (ISO 8601)',
        example: '2025-12-31',
    })
    @IsOptional()
    @IsDateString()
    @ValidateIf(o => o.endDate !== undefined)
    endDate?: string;

    @ApiPropertyOptional({
        description: 'Enable automatic debit from wallet',
        example: false,
        default: false,
    })
    @IsOptional()
    @IsBoolean()
    autoDebit?: boolean;

    @ApiPropertyOptional({
        description: 'Group ID for group contributions',
        example: '550e8400-e29b-41d4-a716-446655440000',
    })
    @IsOptional()
    @IsUUID()
    groupId?: string;
}
