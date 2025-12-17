import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, IsNotEmpty } from 'class-validator';

export class CreateWalletDto {
    @ApiProperty({
        description: 'ISO 4217 currency code (e.g., USD, EUR, NGN)',
        example: 'USD',
        minLength: 3,
        maxLength: 3,
    })
    @IsString()
    @IsNotEmpty()
    @Length(3, 3, { message: 'Currency code must be exactly 3 characters' })
    currency: string;
}
