import { Repository, DataSource } from 'typeorm';
import { Group } from '../../database/entities/group.entity';
import { GroupMember } from '../../database/entities/group-member.entity';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { StartGroupCycleDto } from './dto/start-group-cycle.dto';
import { UsersService } from '../users/users.service';
import { ContributionsService } from '../contributions/contributions.service';
export declare class GroupsService {
    private readonly groupRepository;
    private readonly memberRepository;
    private readonly usersService;
    private readonly contributionsService;
    private readonly dataSource;
    constructor(groupRepository: Repository<Group>, memberRepository: Repository<GroupMember>, usersService: UsersService, contributionsService: ContributionsService, dataSource: DataSource);
    createGroup(creatorId: string, createDto: CreateGroupDto): Promise<Group>;
    getGroupDetails(groupId: string): Promise<Group>;
    getUserGroups(userId: string): Promise<Group[]>;
    discoverGroups(userId: string): Promise<Group[]>;
    updateGroup(groupId: string, updateDto: UpdateGroupDto): Promise<Group>;
    addMember(groupId: string, addMemberDto: AddMemberDto): Promise<GroupMember>;
    removeMember(groupId: string, userId: string): Promise<void>;
    isGroupAdmin(groupId: string, userId: string): Promise<boolean>;
    startGroupCycle(groupId: string, startDto: StartGroupCycleDto): Promise<void>;
}
