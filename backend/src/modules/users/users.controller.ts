import { Controller, Get, Patch, Body, UseGuards, Post, UseInterceptors, UploadedFile, BadRequestException, ClassSerializerInterceptor } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@ApiTags('Users')
@Controller('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('me')
    @ApiOperation({ summary: 'Get current user profile' })
    @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
    async getProfile(@CurrentUser() user: User) {
        return this.usersService.findById(user.id);
    }

    @Patch('profile')
    @ApiOperation({ summary: 'Update user profile' })
    @ApiResponse({ status: 200, description: 'Profile updated successfully' })
    async updateProfile(
        @CurrentUser() user: User,
        @Body() updateDto: UpdateUserDto,
    ) {
        return this.usersService.update(user.id, updateDto);
    }

    @Post('avatar')
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/avatars',
            filename: (req: any, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, `${req.user?.id || 'anon'}-${uniqueSuffix}${extname(file.originalname)}`);
            },
        }),
        fileFilter: (req, file, cb) => {
            if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
                return cb(new BadRequestException('Only image files are allowed!'), false);
            }
            cb(null, true);
        },
        limits: { fileSize: 5 * 1024 * 1024 } // 5MB
    }))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    @ApiOperation({ summary: 'Upload user avatar' })
    @ApiResponse({ status: 201, description: 'Avatar uploaded successfully' })
    async uploadAvatar(@CurrentUser() user: User, @UploadedFile() file: Express.Multer.File) {
        console.log(`[DEBUG] Received avatar upload for user ${user.id}`);
        if (!file) {
            console.log('[DEBUG] No file uploaded');
            throw new BadRequestException('File is required');
        }
        console.log(`[DEBUG] File saved: ${file.filename}`);
        const avatarUrl = `/uploads/avatars/${file.filename}`;
        try {
            const updatedUser = await this.usersService.updateAvatar(user.id, avatarUrl);
            console.log('[DEBUG] User profile updated with avatarUrl:', avatarUrl);
            return updatedUser;
        } catch (error) {
            console.error('[DEBUG] Error updating user avatar:', error);
            throw error;
        }
    }
}
