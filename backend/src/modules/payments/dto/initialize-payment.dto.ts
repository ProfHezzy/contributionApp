import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional, Min, IsEnum, IsBoolean } from 'class-validator';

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

    @ApiPropertyOptional({
        description: 'Save payment method for future use',
        example: true,
        default: false,
    })
    @IsOptional()
    @IsBoolean()
    saveCard?: boolean;
}
// Trigger rebuild
