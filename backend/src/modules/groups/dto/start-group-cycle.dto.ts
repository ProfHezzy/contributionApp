import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsEnum, IsDateString, IsOptional, Min } from 'class-validator';
import { ContributionFrequency } from '../../../database/enums';

export class StartGroupCycleDto {
    @ApiProperty({ example: 1000 })
    @IsNumber()
    @Min(0.01)
    amount: number;

    @ApiProperty({ enum: ContributionFrequency, example: ContributionFrequency.MONTHLY })
    @IsEnum(ContributionFrequency)
    frequency: ContributionFrequency;

    @ApiProperty({ example: '2023-01-01' })
    @IsDateString()
    startDate: string;

    @ApiProperty({ example: 'NGN', default: 'NGN' })
    @IsOptional()
    currency?: string;
}
