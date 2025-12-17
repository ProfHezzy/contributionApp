import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsUUID, IsOptional } from 'class-validator';
import { GroupRole } from '../../../database/entities/group-member.entity';

export class AddMemberDto {
    @ApiProperty({
        description: 'User ID to add to group',
        example: '550e8400-e29b-41d4-a716-446655440000',
    })
    @IsUUID()
    userId: string;

    @ApiPropertyOptional({
        description: 'Role to assign for the new member',
        enum: GroupRole,
        default: GroupRole.MEMBER,
    })
    @IsOptional()
    @IsEnum(GroupRole)
    role?: GroupRole;
}
