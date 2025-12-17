import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsUUID, Min, IsOptional } from 'class-validator';

export class CreatePayoutDto {
    @ApiProperty({ description: 'ID of the group', example: 'uuid-string' })
    @IsUUID()
    groupId: string;

    @ApiProperty({ description: 'ID of the recipient user', example: 'uuid-string' })
    @IsUUID()
    recipientId: string;

    @ApiProperty({ description: 'Amount to payout', example: 50000 })
    @IsNumber()
    @Min(1)
    amount: number;

    @ApiProperty({ description: 'Optional note or description', required: false, example: 'Weekly payout' })
    @IsOptional()
    @IsString()
    description?: string;
}
