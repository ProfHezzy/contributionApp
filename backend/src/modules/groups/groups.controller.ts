import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { GroupRolesGuard, Roles } from './guards/group-roles.guard';
import { GroupRole } from '../../database/entities/group-member.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';
import { StartGroupCycleDto } from './dto/start-group-cycle.dto';

@ApiTags('Groups')
@Controller('groups')
@ApiBearerAuth()
@UseGuards(GroupRolesGuard)
export class GroupsController {
    constructor(private readonly groupsService: GroupsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new group' })
    @ApiResponse({ status: 201, description: 'Group created successfully' })
    async createGroup(@CurrentUser() user: User, @Body() createDto: CreateGroupDto) {
        return this.groupsService.createGroup(user.id, createDto);
    }

    @Get()
    @ApiOperation({ summary: 'List user groups' })
    @ApiResponse({ status: 200, description: 'User groups retrieved successfully' })
    async getUserGroups(@CurrentUser() user: User) {
        return this.groupsService.getUserGroups(user.id);
    }

    @Get(':id')
    @ApiParam({ name: 'id', description: 'Group ID' })
    @ApiOperation({ summary: 'Get group details' })
    @ApiResponse({ status: 200, description: 'Group details retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Group not found' })
    async getGroupDetails(@Param('id') id: string) {
        return this.groupsService.getGroupDetails(id);
    }

    @Put(':id')
    @Roles(GroupRole.ADMIN)
    @ApiParam({ name: 'id', description: 'Group ID' })
    @ApiOperation({ summary: 'Update group details (Admin only)' })
    @ApiResponse({ status: 200, description: 'Group updated successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
    async updateGroup(@Param('id') id: string, @Body() updateDto: UpdateGroupDto) {
        return this.groupsService.updateGroup(id, updateDto);
    }

    @Post(':id/members')
    @Roles(GroupRole.ADMIN)
    @ApiParam({ name: 'id', description: 'Group ID' })
    @ApiOperation({ summary: 'Add member to group (Admin only)' })
    @ApiResponse({ status: 201, description: 'Member added successfully' })
    @ApiResponse({ status: 400, description: 'User already member or max capacity reached' })
    @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
    async addMember(@Param('id') id: string, @Body() addMemberDto: AddMemberDto) {
        return this.groupsService.addMember(id, addMemberDto);
    }

    @Delete(':id/members/:userId')
    @Roles(GroupRole.ADMIN)
    @ApiParam({ name: 'id', description: 'Group ID' })
    @ApiParam({ name: 'userId', description: 'User ID to remove' })
    @ApiOperation({ summary: 'Remove member from group (Admin only)' })
    @ApiResponse({ status: 200, description: 'Member removed successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
    async removeMember(@Param('id') id: string, @Param('userId') userId: string) {
        await this.groupsService.removeMember(id, userId);
        return { message: 'Member removed successfully' };
    }

    @Post(':id/leave')
    @ApiParam({ name: 'id', description: 'Group ID' })
    @ApiOperation({ summary: 'Leave a group' })
    @ApiResponse({ status: 200, description: 'Left group successfully' })
    async leaveGroup(@Param('id') id: string, @CurrentUser() user: User) {
        await this.groupsService.removeMember(id, user.id);
        return { message: 'Left group successfully' };
    }
    @Get('discover')
    @ApiOperation({ summary: 'Discover new groups' })
    @ApiResponse({ status: 200, description: 'Groups available to join' })
    async discoverGroups(@CurrentUser() user: User) {
        return this.groupsService.discoverGroups(user.id);
    }

    @Post(':id/join')
    @ApiParam({ name: 'id', description: 'Group ID' })
    @ApiOperation({ summary: 'Join a group' })
    @ApiResponse({ status: 201, description: 'Joined group successfully' })
    @ApiResponse({ status: 400, description: 'Already a member or group full' })
    async joinGroup(@Param('id') id: string, @CurrentUser() user: User) {
        return this.groupsService.addMember(id, { userId: user.id });
    }

    @Post(':id/start-cycle')
    @Roles(GroupRole.ADMIN)
    @ApiParam({ name: 'id', description: 'Group ID' })
    @ApiOperation({ summary: 'Start a contribution cycle for the group (Admin only)' })
    @ApiResponse({ status: 200, description: 'Cycle started successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
    async startGroupCycle(@Param('id') id: string, @Body() startDto: StartGroupCycleDto) {
        await this.groupsService.startGroupCycle(id, startDto);
        return { message: 'Group contribution cycle started successfully' };
    }
}
