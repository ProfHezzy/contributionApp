import { Controller, Get, Param, Patch, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../database/enums';

@ApiTags('Admin')
@Controller('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminController {
    constructor(private readonly adminService: AdminService) { }

    @Get('users')
    @ApiOperation({ summary: 'List all users (paginated)' })
    @ApiResponse({ status: 200, description: 'List of users' })
    async getAllUsers(@Query() query: AdminUserQueryDto) {
        return this.adminService.getAllUsers(query);
    }

    @Get('users/:id')
    @ApiOperation({ summary: 'Get user details' })
    @ApiResponse({ status: 200, description: 'User details' })
    async getUserDetails(@Param('id') userId: string) {
        return this.adminService.getUserDetails(userId);
    }

    @Patch('users/:id/status')
    @ApiOperation({ summary: 'Update user active status (Block/Unblock)' })
    @ApiResponse({ status: 200, description: 'User status updated' })
    async updateUserStatus(@Param('id') userId: string, @Body() updateDto: UpdateUserStatusDto) {
        return this.adminService.updateUserStatus(userId, updateDto.isActive);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get dashboard statistics' })
    @ApiResponse({ status: 200, description: 'Dashboard stats' })
    async getDashboardStats() {
        return this.adminService.getDashboardStats();
    }
}
