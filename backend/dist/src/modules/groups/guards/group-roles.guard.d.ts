import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Repository } from 'typeorm';
import { GroupMember, GroupRole } from '../../../database/entities/group-member.entity';
export declare const ROLES_KEY = "group_roles";
export declare const Roles: (...roles: GroupRole[]) => (target: any, key: string | symbol, descriptor: PropertyDescriptor) => PropertyDescriptor;
export declare class GroupRolesGuard implements CanActivate {
    private reflector;
    private readonly memberRepository;
    constructor(reflector: Reflector, memberRepository: Repository<GroupMember>);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
