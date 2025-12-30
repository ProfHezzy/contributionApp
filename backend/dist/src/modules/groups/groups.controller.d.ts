import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { User } from '../../database/entities/user.entity';
import { StartGroupCycleDto } from './dto/start-group-cycle.dto';
export declare class GroupsController {
    private readonly groupsService;
    constructor(groupsService: GroupsService);
    createGroup(user: User, createDto: CreateGroupDto): Promise<import("../../database/entities").Group>;
    getUserGroups(user: User): Promise<import("../../database/entities").Group[]>;
    getGroupDetails(id: string): Promise<import("../../database/entities").Group>;
    updateGroup(id: string, updateDto: UpdateGroupDto): Promise<import("../../database/entities").Group>;
    addMember(id: string, addMemberDto: AddMemberDto): Promise<import("../../database/entities/group-member.entity").GroupMember>;
    removeMember(id: string, userId: string): Promise<{
        message: string;
    }>;
    leaveGroup(id: string, user: User): Promise<{
        message: string;
    }>;
    discoverGroups(user: User): Promise<import("../../database/entities").Group[]>;
    joinGroup(id: string, user: User): Promise<import("../../database/entities/group-member.entity").GroupMember>;
    startGroupCycle(id: string, startDto: StartGroupCycleDto): Promise<{
        message: string;
    }>;
}
