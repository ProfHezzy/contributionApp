import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsNumber, IsOptional, Min } from 'class-validator';

export class MakePaymentDto {
    @ApiProperty({
        description: 'Wallet ID to debit payment from',
        example: '550e8400-e29b-41d4-a716-446655440000',
    })
    @IsUUID()
    walletId: string;

    @ApiProperty({
        description: 'Payment amount',
        example: 100.00,
        minimum: 0.01,
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01, { message: 'Amount must be greater than 0' })
    amount: number;

    @ApiPropertyOptional({
        description: 'Optional scheduled payment ID to mark as paid',
        example: '550e8400-e29b-41d4-a716-446655440001',
    })
    @IsOptional()
    @IsUUID()
    paymentId?: string;
}
