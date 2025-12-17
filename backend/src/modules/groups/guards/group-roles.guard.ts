import { Injectable, CanActivate, ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GroupMember, GroupRole } from '../../../database/entities/group-member.entity';

export const ROLES_KEY = 'group_roles';
export const Roles = (...roles: GroupRole[]) => {
    return (target: any, key: string | symbol, descriptor: PropertyDescriptor) => {
        Reflector.createDecorator<GroupRole[]>()(roles);
        Reflect.defineMetadata(ROLES_KEY, roles, descriptor.value);
        return descriptor;
    };
};

@Injectable()
export class GroupRolesGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        @InjectRepository(GroupMember)
        private readonly memberRepository: Repository<GroupMember>,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredRoles = this.reflector.getAllAndOverride<GroupRole[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const groupId = request.params.id;

        if (!user || !user.id) {
            throw new ForbiddenException('User not authenticated');
        }

        if (!groupId) {
            // If no group ID in params, skip checking group-specific roles
            // This is valid for endpoints like "create group" or "list my groups"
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
            // Not a member of the group
            // If validation is needed for non-members (e.g. joining active groups), handle separately
            // For endpoints requiring membership/admin rights, this is forbidden
            if (requiredRoles && requiredRoles.length > 0) {
                throw new ForbiddenException('You are not a member of this group');
            }
            // For public endpoints about the group, allow access (logic can be expanded)
            return true;
        }

        // Attach member role to request for use in controller
        request.member = member;

        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        if (!requiredRoles.includes(member.role)) {
            throw new ForbiddenException('Insufficient permissions within this group');
        }

        return true;
    }
}
