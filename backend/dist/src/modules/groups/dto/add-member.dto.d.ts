import { GroupRole } from '../../../database/entities/group-member.entity';
export declare class AddMemberDto {
    userId: string;
    role?: GroupRole;
}
