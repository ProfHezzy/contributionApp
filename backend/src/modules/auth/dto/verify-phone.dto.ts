import { IsNotEmpty, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyPhoneDto {
    @ApiProperty({ example: '123456', description: 'Phone verification code', minLength: 6, maxLength: 6 })
    @IsString()
    @IsNotEmpty({ message: 'Verification code is required' })
    @Length(6, 6, { message: 'Verification code must be 6 digits' })
    code: string;
}
