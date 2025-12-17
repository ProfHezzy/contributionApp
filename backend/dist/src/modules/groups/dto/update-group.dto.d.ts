import { GroupVisibility, GroupStatus } from '../../../database/entities/group.entity';
export declare class UpdateGroupDto {
    name?: string;
    description?: string;
    visibility?: GroupVisibility;
    maxMembers?: number;
    status?: GroupStatus;
    imageUrl?: string;
}
