import { IsString, IsNotEmpty, IsEnum, IsOptional, IsNumber, Min, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { GroupType, GroupVisibility } from '../../../database/entities/group.entity';

export class CreateGroupDto {
    @ApiProperty({ example: 'My Savings Group' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name: string;

    @ApiPropertyOptional({ example: 'A group for saving money together' })
    @IsString()
    @IsOptional()
    @MaxLength(500)
    description?: string;

    @ApiProperty({ enum: GroupType, default: GroupType.ROTATIONAL })
    @IsEnum(GroupType)
    @IsOptional()
    type?: GroupType;

    @ApiProperty({ enum: GroupVisibility, default: GroupVisibility.PUBLIC })
    @IsEnum(GroupVisibility)
    @IsOptional()
    visibility?: GroupVisibility;

    @ApiPropertyOptional({ example: 50, default: 50 })
    @IsNumber()
    @Min(2)
    @IsOptional()
    maxMembers?: number;

    // Additional fields for simplified contribution setup could be added here
    // e.g., contributionAmount, frequency - but for now keep it to core group props
}
