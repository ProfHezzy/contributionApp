import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Group, GroupStatus } from '../../database/entities/group.entity';
import { GroupMember, GroupRole } from '../../database/entities/group-member.entity';
import { User } from '../../database/entities/user.entity';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { StartGroupCycleDto } from './dto/start-group-cycle.dto';
import { UsersService } from '../users/users.service';
import { ContributionsService } from '../contributions/contributions.service';
import { CreateContributionDto } from '../contributions/dto/create-contribution.dto';

@Injectable()
export class GroupsService {
    constructor(
        @InjectRepository(Group)
        private readonly groupRepository: Repository<Group>,
        @InjectRepository(GroupMember)
        private readonly memberRepository: Repository<GroupMember>,
        private readonly usersService: UsersService,
        private readonly contributionsService: ContributionsService,
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Create a new group
     */
    async createGroup(creatorId: string, createDto: CreateGroupDto): Promise<Group> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Create group entity
            const group = this.groupRepository.create({
                ...createDto,
                creatorId,
                status: GroupStatus.ACTIVE,
            });

            const savedGroup = await queryRunner.manager.save(Group, group);

            // Add creator as ADMIN member
            const member = this.memberRepository.create({
                groupId: savedGroup.id,
                userId: creatorId,
                role: GroupRole.ADMIN,
                isActive: true,
                joinedAt: new Date(),
            });

            await queryRunner.manager.save(GroupMember, member);

            await queryRunner.commitTransaction();
            return savedGroup;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Get details of a specific group
     */
    async getGroupDetails(groupId: string): Promise<Group> {
        const group = await this.groupRepository.findOne({
            where: { id: groupId },
            relations: ['members', 'members.user'],
        });

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        return group;
    }

    /**
     * List all groups a user belongs to
     */
    async getUserGroups(userId: string): Promise<Group[]> {
        const members = await this.memberRepository.find({
            where: { userId, isActive: true },
            relations: ['group'],
            order: { joinedAt: 'DESC' },
        });

        return members.map(member => member.group);
    }

    /**
     * Discover groups the user is not a member of
     */
    async discoverGroups(userId: string): Promise<Group[]> {
        return this.groupRepository.createQueryBuilder('group')
            .leftJoin('group.members', 'member', 'member.userId = :userId AND member.isActive = true', { userId })
            .where('member.id IS NULL')
            .andWhere('group.status = :status', { status: GroupStatus.ACTIVE })
            .getMany();
    }

    /**
     * Update group details
     */
    async updateGroup(groupId: string, updateDto: UpdateGroupDto): Promise<Group> {
        const group = await this.groupRepository.findOne({
            where: { id: groupId },
        });

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        Object.assign(group, updateDto);
        return this.groupRepository.save(group);
    }

    /**
     * Add a member to the group
     */
    async addMember(groupId: string, addMemberDto: AddMemberDto): Promise<GroupMember> {
        const group = await this.groupRepository.findOne({
            where: { id: groupId },
        });

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        // Validate user exists
        try {
            await this.usersService.findById(addMemberDto.userId);
        } catch (error) {
            throw new BadRequestException('User not found');
        }

        // Check if user is already a member
        const existingMember = await this.memberRepository.findOne({
            where: { groupId, userId: addMemberDto.userId },
        });

        if (existingMember) {
            if (existingMember.isActive) {
                throw new BadRequestException('User is already a member of this group');
            } else {
                // Re-activate member
                existingMember.isActive = true;
                existingMember.role = addMemberDto.role || GroupRole.MEMBER;
                existingMember.joinedAt = new Date(); // Reset join date
                return this.memberRepository.save(existingMember);
            }
        }

        // Check max members
        const memberCount = await this.memberRepository.count({
            where: { groupId, isActive: true },
        });

        if (memberCount >= group.maxMembers) {
            throw new BadRequestException('Group has reached maximum capacity');
        }

        // Add new member
        const newMember = this.memberRepository.create({
            groupId,
            userId: addMemberDto.userId,
            role: addMemberDto.role || GroupRole.MEMBER,
            isActive: true,
            joinedAt: new Date(),
        });

        return this.memberRepository.save(newMember);
    }

    /**
     * Remove a member from the group (or member leaves)
     */
    async removeMember(groupId: string, userId: string): Promise<void> {
        const member = await this.memberRepository.findOne({
            where: { groupId, userId, isActive: true },
        });

        if (!member) {
            throw new NotFoundException('Member not found in this group');
        }

        // Don't allow removing the last admin if there are other members
        // Logic can be complex here; simplified for now
        const group = await this.groupRepository.findOne({ where: { id: groupId } });
        if (group && group.creatorId === userId) {
            // Check if there are other members
            const count = await this.memberRepository.count({ where: { groupId, isActive: true } });
            if (count > 1) {
                throw new BadRequestException('Creator cannot leave group with active members. Transfer ownership first.');
            }
        }

        member.isActive = false;
        await this.memberRepository.save(member);
    }

    /**
     * Check if a user is an admin of the group
     */
    async isGroupAdmin(groupId: string, userId: string): Promise<boolean> {
        const member = await this.memberRepository.findOne({
            where: { groupId, userId, isActive: true },
        });

        return !!(member && member.role === GroupRole.ADMIN);
    }

    /**
     * Start a contribution cycle for the group
     */
    async startGroupCycle(groupId: string, startDto: StartGroupCycleDto): Promise<void> {
        const group = await this.getGroupDetails(groupId);

        // Logic to prevent multiple active cycles could be added here
        // For now, we assume admin knows what they are doing

        const members = await this.memberRepository.find({
            where: { groupId, isActive: true },
        });

        if (members.length < 2) {
            // throw new BadRequestException('Need at least 2 members to start a cycle');
        }

        const createContributionDto: CreateContributionDto = {
            amount: startDto.amount,
            frequency: startDto.frequency,
            currency: startDto.currency || 'NGN',
            startDate: startDto.startDate,
            groupId: group.id,
            autoDebit: false // Default to false, users can enable later
        };

        // Create contribution record for each member
        for (const member of members) {
            try {
                await this.contributionsService.createContribution(member.userId, createContributionDto);
            } catch (error) {
                console.error(`Failed to create contribution for user ${member.userId}`, error);
                // Continue for other members or throw? For MVP, log and continue might be safer to avoid partial state
                // Ideally this should be in a transaction, but createContribution starts its own transaction.
                // We'll leave as is for MVP.
            }
        }
    }
}
