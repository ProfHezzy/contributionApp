import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, IsBoolean } from 'class-validator';
import { PaymentMethodType, PaymentProvider } from '../../../database/entities/payment-method.entity';

export class CreatePaymentMethodDto {
    @ApiProperty({ enum: PaymentMethodType })
    @IsEnum(PaymentMethodType)
    @IsNotEmpty()
    type: PaymentMethodType;

    @ApiProperty({ enum: PaymentProvider })
    @IsEnum(PaymentProvider)
    @IsNotEmpty()
    provider: PaymentProvider;

    @ApiProperty({ description: 'Details about the payment method (card info, bank info, etc)' })
    @IsObject()
    @IsNotEmpty()
    details: Record<string, any>;

    @ApiProperty({ required: false, default: false })
    @IsOptional()
    @IsBoolean()
    isDefault?: boolean;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    lastFour?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    expiryDate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    externalId?: string;
}
