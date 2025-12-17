import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, IsOptional, Length, IsInt, Min, Max, IsUrl } from 'class-validator';
import { GroupVisibility, GroupStatus } from '../../../database/entities/group.entity';

export class UpdateGroupDto {
    @ApiPropertyOptional({
        description: 'Group name',
        minLength: 3,
        maxLength: 100,
    })
    @IsOptional()
    @IsString()
    @Length(3, 100)
    name?: string;

    @ApiPropertyOptional({
        description: 'Group description',
    })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({
        description: 'Group visibility',
        enum: GroupVisibility,
    })
    @IsOptional()
    @IsEnum(GroupVisibility)
    visibility?: GroupVisibility;

    @ApiPropertyOptional({
        description: 'Maximum number of members',
        minimum: 2,
        maximum: 1000,
    })
    @IsOptional()
    @IsInt()
    @Min(2)
    @Max(1000)
    maxMembers?: number;

    @ApiPropertyOptional({
        description: 'Group status',
        enum: GroupStatus,
    })
    @IsOptional()
    @IsEnum(GroupStatus)
    status?: GroupStatus;

    @ApiPropertyOptional({
        description: 'Group image URL',
    })
    @IsOptional()
    @IsUrl()
    imageUrl?: string;
}
