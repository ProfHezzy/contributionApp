import { GroupType, GroupVisibility } from '../../../database/entities/group.entity';
export declare class CreateGroupDto {
    name: string;
    description?: string;
    type?: GroupType;
    visibility?: GroupVisibility;
    maxMembers?: number;
}
