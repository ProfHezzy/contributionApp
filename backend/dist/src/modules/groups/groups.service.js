"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const group_entity_1 = require("../../database/entities/group.entity");
const group_member_entity_1 = require("../../database/entities/group-member.entity");
const users_service_1 = require("../users/users.service");
const contributions_service_1 = require("../contributions/contributions.service");
let GroupsService = class GroupsService {
    groupRepository;
    memberRepository;
    usersService;
    contributionsService;
    dataSource;
    constructor(groupRepository, memberRepository, usersService, contributionsService, dataSource) {
        this.groupRepository = groupRepository;
        this.memberRepository = memberRepository;
        this.usersService = usersService;
        this.contributionsService = contributionsService;
        this.dataSource = dataSource;
    }
    async createGroup(creatorId, createDto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const group = this.groupRepository.create({
                ...createDto,
                creatorId,
                status: group_entity_1.GroupStatus.ACTIVE,
            });
            const savedGroup = await queryRunner.manager.save(group_entity_1.Group, group);
            const member = this.memberRepository.create({
                groupId: savedGroup.id,
                userId: creatorId,
                role: group_member_entity_1.GroupRole.ADMIN,
                isActive: true,
                joinedAt: new Date(),
            });
            await queryRunner.manager.save(group_member_entity_1.GroupMember, member);
            await queryRunner.commitTransaction();
            return savedGroup;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async getGroupDetails(groupId) {
        const group = await this.groupRepository.findOne({
            where: { id: groupId },
            relations: ['members', 'members.user'],
        });
        if (!group) {
            throw new common_1.NotFoundException('Group not found');
        }
        return group;
    }
    async getUserGroups(userId) {
        const members = await this.memberRepository.find({
            where: { userId, isActive: true },
            relations: ['group'],
            order: { joinedAt: 'DESC' },
        });
        return members.map(member => member.group);
    }
    async discoverGroups(userId) {
        return this.groupRepository.createQueryBuilder('group')
            .leftJoin('group.members', 'member', 'member.userId = :userId AND member.isActive = true', { userId })
            .where('member.id IS NULL')
            .andWhere('group.status = :status', { status: group_entity_1.GroupStatus.ACTIVE })
            .getMany();
    }
    async updateGroup(groupId, updateDto) {
        const group = await this.groupRepository.findOne({
            where: { id: groupId },
        });
        if (!group) {
            throw new common_1.NotFoundException('Group not found');
        }
        Object.assign(group, updateDto);
        return this.groupRepository.save(group);
    }
    async addMember(groupId, addMemberDto) {
        const group = await this.groupRepository.findOne({
            where: { id: groupId },
        });
        if (!group) {
            throw new common_1.NotFoundException('Group not found');
        }
        try {
            await this.usersService.findById(addMemberDto.userId);
        }
        catch (error) {
            throw new common_1.BadRequestException('User not found');
        }
        const existingMember = await this.memberRepository.findOne({
            where: { groupId, userId: addMemberDto.userId },
        });
        if (existingMember) {
            if (existingMember.isActive) {
                throw new common_1.BadRequestException('User is already a member of this group');
            }
            else {
                existingMember.isActive = true;
                existingMember.role = addMemberDto.role || group_member_entity_1.GroupRole.MEMBER;
                existingMember.joinedAt = new Date();
                return this.memberRepository.save(existingMember);
            }
        }
        const memberCount = await this.memberRepository.count({
            where: { groupId, isActive: true },
        });
        if (memberCount >= group.maxMembers) {
            throw new common_1.BadRequestException('Group has reached maximum capacity');
        }
        const newMember = this.memberRepository.create({
            groupId,
            userId: addMemberDto.userId,
            role: addMemberDto.role || group_member_entity_1.GroupRole.MEMBER,
            isActive: true,
            joinedAt: new Date(),
        });
        return this.memberRepository.save(newMember);
    }
    async removeMember(groupId, userId) {
        const member = await this.memberRepository.findOne({
            where: { groupId, userId, isActive: true },
        });
        if (!member) {
            throw new common_1.NotFoundException('Member not found in this group');
        }
        const group = await this.groupRepository.findOne({ where: { id: groupId } });
        if (group && group.creatorId === userId) {
            const count = await this.memberRepository.count({ where: { groupId, isActive: true } });
            if (count > 1) {
                throw new common_1.BadRequestException('Creator cannot leave group with active members. Transfer ownership first.');
            }
        }
        member.isActive = false;
        await this.memberRepository.save(member);
    }
    async isGroupAdmin(groupId, userId) {
        const member = await this.memberRepository.findOne({
            where: { groupId, userId, isActive: true },
        });
        return !!(member && member.role === group_member_entity_1.GroupRole.ADMIN);
    }
    async startGroupCycle(groupId, startDto) {
        const group = await this.getGroupDetails(groupId);
        const members = await this.memberRepository.find({
            where: { groupId, isActive: true },
        });
        if (members.length < 2) {
        }
        const createContributionDto = {
            amount: startDto.amount,
            frequency: startDto.frequency,
            currency: startDto.currency || 'NGN',
            startDate: startDto.startDate,
            groupId: group.id,
            autoDebit: false
        };
        for (const member of members) {
            try {
                await this.contributionsService.createContribution(member.userId, createContributionDto);
            }
            catch (error) {
                console.error(`Failed to create contribution for user ${member.userId}`, error);
            }
        }
    }
};
exports.GroupsService = GroupsService;
exports.GroupsService = GroupsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(group_entity_1.Group)),
    __param(1, (0, typeorm_1.InjectRepository)(group_member_entity_1.GroupMember)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        users_service_1.UsersService,
        contributions_service_1.ContributionsService,
        typeorm_2.DataSource])
], GroupsService);
//# sourceMappingURL=groups.service.js.map