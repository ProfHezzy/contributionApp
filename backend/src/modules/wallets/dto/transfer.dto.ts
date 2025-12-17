import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsUUID, Min, IsNotEmpty, ValidateIf } from 'class-validator';

export class TransferDto {
    @ApiProperty({
        description: 'Source wallet ID',
        example: '550e8400-e29b-41d4-a716-446655440000',
    })
    @IsUUID()
    @IsNotEmpty()
    fromWalletId: string;

    @ApiProperty({
        description: 'Destination wallet ID',
        example: '550e8400-e29b-41d4-a716-446655440001',
    })
    @IsUUID()
    @IsNotEmpty()
    @ValidateIf(o => o.toWalletId !== o.fromWalletId, {
        message: 'Source and destination wallets must be different',
    })
    toWalletId: string;

    @ApiProperty({
        description: 'Amount to transfer',
        example: 100.50,
        minimum: 0.01,
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01, { message: 'Amount must be greater than 0' })
    amount: number;

    @ApiProperty({
        description: 'Optional description for the transfer',
        example: 'Payment for services',
        required: false,
    })
    @IsString()
    @IsOptional()
    description?: string;
}
