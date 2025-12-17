import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({ example: 'john.doe@example.com', description: 'Email or phone number' })
    @IsNotEmpty({ message: 'Email or phone is required' })
    @IsString()
    emailOrPhone: string;

    @ApiProperty({ example: 'SecurePass123!', description: 'User password' })
    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    password: string;
}
