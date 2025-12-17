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
exports.GroupRolesGuard = exports.Roles = exports.ROLES_KEY = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const group_member_entity_1 = require("../../../database/entities/group-member.entity");
exports.ROLES_KEY = 'group_roles';
const Roles = (...roles) => {
    return (target, key, descriptor) => {
        core_1.Reflector.createDecorator()(roles);
        Reflect.defineMetadata(exports.ROLES_KEY, roles, descriptor.value);
        return descriptor;
    };
};
exports.Roles = Roles;
let GroupRolesGuard = class GroupRolesGuard {
    reflector;
    memberRepository;
    constructor(reflector, memberRepository) {
        this.reflector = reflector;
        this.memberRepository = memberRepository;
    }
    async canActivate(context) {
        const requiredRoles = this.reflector.getAllAndOverride(exports.ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const groupId = request.params.id;
        if (!user || !user.id) {
            throw new common_1.ForbiddenException('User not authenticated');
        }
        if (!groupId) {
            return true;
        }
        const member = await this.memberRepository.findOne({
            where: {
                groupId: groupId,
                userId: user.id,
                isActive: true,
            },
        });
        if (!member) {
            if (requiredRoles && requiredRoles.length > 0) {
                throw new common_1.ForbiddenException('You are not a member of this group');
            }
            return true;
        }
        request.member = member;
        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }
        if (!requiredRoles.includes(member.role)) {
            throw new common_1.ForbiddenException('Insufficient permissions within this group');
        }
        return true;
    }
};
exports.GroupRolesGuard = GroupRolesGuard;
exports.GroupRolesGuard = GroupRolesGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(group_member_entity_1.GroupMember)),
    __metadata("design:paramtypes", [core_1.Reflector,
        typeorm_2.Repository])
], GroupRolesGuard);
//# sourceMappingURL=group-roles.guard.js.map