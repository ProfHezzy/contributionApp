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
exports.GroupsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const groups_service_1 = require("./groups.service");
const create_group_dto_1 = require("./dto/create-group.dto");
const update_group_dto_1 = require("./dto/update-group.dto");
const add_member_dto_1 = require("./dto/add-member.dto");
const group_roles_guard_1 = require("./guards/group-roles.guard");
const group_member_entity_1 = require("../../database/entities/group-member.entity");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const user_entity_1 = require("../../database/entities/user.entity");
const start_group_cycle_dto_1 = require("./dto/start-group-cycle.dto");
let GroupsController = class GroupsController {
    groupsService;
    constructor(groupsService) {
        this.groupsService = groupsService;
    }
    async createGroup(user, createDto) {
        return this.groupsService.createGroup(user.id, createDto);
    }
    async getUserGroups(user) {
        return this.groupsService.getUserGroups(user.id);
    }
    async getGroupDetails(id) {
        return this.groupsService.getGroupDetails(id);
    }
    async updateGroup(id, updateDto) {
        return this.groupsService.updateGroup(id, updateDto);
    }
    async addMember(id, addMemberDto) {
        return this.groupsService.addMember(id, addMemberDto);
    }
    async removeMember(id, userId) {
        await this.groupsService.removeMember(id, userId);
        return { message: 'Member removed successfully' };
    }
    async leaveGroup(id, user) {
        await this.groupsService.removeMember(id, user.id);
        return { message: 'Left group successfully' };
    }
    async discoverGroups(user) {
        return this.groupsService.discoverGroups(user.id);
    }
    async joinGroup(id, user) {
        return this.groupsService.addMember(id, { userId: user.id });
    }
    async startGroupCycle(id, startDto) {
        await this.groupsService.startGroupCycle(id, startDto);
        return { message: 'Group contribution cycle started successfully' };
    }
};
exports.GroupsController = GroupsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new group' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Group created successfully' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User, create_group_dto_1.CreateGroupDto]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "createGroup", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List user groups' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User groups retrieved successfully' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "getUserGroups", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Group ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Get group details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Group details retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Group not found' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "getGroupDetails", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, group_roles_guard_1.Roles)(group_member_entity_1.GroupRole.ADMIN),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Group ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Update group details (Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Group updated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - Insufficient permissions' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_group_dto_1.UpdateGroupDto]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "updateGroup", null);
__decorate([
    (0, common_1.Post)(':id/members'),
    (0, group_roles_guard_1.Roles)(group_member_entity_1.GroupRole.ADMIN),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Group ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Add member to group (Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Member added successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'User already member or max capacity reached' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - Insufficient permissions' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, add_member_dto_1.AddMemberDto]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "addMember", null);
__decorate([
    (0, common_1.Delete)(':id/members/:userId'),
    (0, group_roles_guard_1.Roles)(group_member_entity_1.GroupRole.ADMIN),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Group ID' }),
    (0, swagger_1.ApiParam)({ name: 'userId', description: 'User ID to remove' }),
    (0, swagger_1.ApiOperation)({ summary: 'Remove member from group (Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Member removed successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - Insufficient permissions' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "removeMember", null);
__decorate([
    (0, common_1.Post)(':id/leave'),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Group ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Leave a group' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Left group successfully' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "leaveGroup", null);
__decorate([
    (0, common_1.Get)('discover'),
    (0, swagger_1.ApiOperation)({ summary: 'Discover new groups' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Groups available to join' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "discoverGroups", null);
__decorate([
    (0, common_1.Post)(':id/join'),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Group ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Join a group' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Joined group successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Already a member or group full' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "joinGroup", null);
__decorate([
    (0, common_1.Post)(':id/start-cycle'),
    (0, group_roles_guard_1.Roles)(group_member_entity_1.GroupRole.ADMIN),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Group ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Start a contribution cycle for the group (Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Cycle started successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - Insufficient permissions' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, start_group_cycle_dto_1.StartGroupCycleDto]),
    __metadata("design:returntype", Promise)
], GroupsController.prototype, "startGroupCycle", null);
exports.GroupsController = GroupsController = __decorate([
    (0, swagger_1.ApiTags)('Groups'),
    (0, common_1.Controller)('groups'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(group_roles_guard_1.GroupRolesGuard),
    __metadata("design:paramtypes", [groups_service_1.GroupsService])
], GroupsController);
//# sourceMappingURL=groups.controller.js.map