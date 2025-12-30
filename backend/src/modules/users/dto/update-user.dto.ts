import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Length } from 'class-validator';

export class UpdateUserDto {
    @ApiPropertyOptional({ example: 'John' })
    @IsOptional()
    @IsString()
    @Length(2, 50)
    firstName?: string;

    @ApiPropertyOptional({ example: 'Doe' })
    @IsOptional()
    @IsString()
    @Length(2, 50)
    lastName?: string;

    @ApiPropertyOptional({ example: '+2348000000000' })
    @IsOptional()
    @IsString()
    @Length(10, 20)
    phone?: string;
}
