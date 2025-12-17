import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional, Min, IsEnum } from 'class-validator';

export class InitializePaymentDto {
    @ApiProperty({
        description: 'Amount to deposit',
        example: 5000,
        minimum: 100,
    })
    @IsNumber()
    @Min(100)
    amount: number;

    @ApiPropertyOptional({
        description: 'Currency code',
        example: 'NGN',
        default: 'NGN',
    })
    @IsOptional()
    @IsString()
    currency?: string;

    @ApiPropertyOptional({
        description: 'Payment channel',
        example: 'card',
    })
    @IsOptional()
    @IsString()
    channel?: string;
}
