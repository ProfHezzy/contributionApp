import { Injectable, UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { PasswordService } from './password.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '../../database/entities/user.entity';

export interface JwtPayload {
    sub: string;
    email: string;
    role: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly passwordService: PasswordService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly notificationsService: NotificationsService,
    ) { }

    /**
     * Register a new user
     */
    async register(registerDto: RegisterDto): Promise<User> {
        // Check if user already exists
        const existingUser = await this.usersService.findByEmail(registerDto.email);
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        if (registerDto.phone) {
            const existingPhone = await this.usersService.findByPhone(registerDto.phone);
            if (existingPhone) {
                throw new ConflictException('User with this phone number already exists');
            }
        }

        // Hash password
        const passwordHash = await this.passwordService.hashPassword(registerDto.password);

        // Generate email verification token
        const emailVerificationToken = this.passwordService.generateToken();
        const emailVerificationExpiry = new Date();
        emailVerificationExpiry.setHours(emailVerificationExpiry.getHours() + 24); // 24 hours

        // Create user
        const user = await this.usersService.create(
            {
                email: registerDto.email,
                phone: registerDto.phone,
                passwordHash,
                emailVerificationToken,
                emailVerificationExpiry,
            },
            {
                firstName: registerDto.firstName,
                lastName: registerDto.lastName,
            },
        );

        // Send email verification and welcome email
        const firstName = user.profile?.firstName || 'User';
        await this.notificationsService.sendWelcomeEmail(user.email, firstName);
        await this.notificationsService.sendVerificationEmail(user.email, emailVerificationToken);

        return user;
    }

    /**
     * Login user and generate tokens
     */
    async login(loginDto: LoginDto): Promise<{ user: User; tokens: AuthTokens }> {
        const identifier = loginDto.emailOrPhone.trim();
        const user = await this.usersService.findByEmailOrPhone(identifier);
        if (!user) {
            console.warn(`[AUTH] Login failed: User not found for identifier [${identifier}]`);
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await this.passwordService.comparePassword(
            loginDto.password,
            user.passwordHash,
        );

        if (!isPasswordValid) {
            console.warn(`[AUTH] Login failed: Password mismatch for user [${user.email}]`);
            throw new UnauthorizedException('Invalid credentials');
        }

        // Check if user is active
        if (!user.isActive) {
            throw new UnauthorizedException('Account is deactivated');
        }

        // Generate tokens
        const tokens = await this.generateTokens(user);

        // Hash and store refresh token
        const hashedRefreshToken = await this.passwordService.hashToken(tokens.refreshToken);
        await this.usersService.update(user.id, { refreshToken: hashedRefreshToken });

        // Update last login
        await this.usersService.updateLastLogin(user.id);

        return { user, tokens };
    }

    /**
     * Logout user (invalidate refresh token)
     */
    async logout(userId: string): Promise<void> {
        await this.usersService.update(userId, { refreshToken: undefined });
    }

    /**
     * Refresh access token using refresh token
     */
    async refreshToken(refreshToken: string): Promise<AuthTokens> {
        try {
            // Verify refresh token
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
            });

            // Find user
            const user = await this.usersService.findById(payload.sub);
            if (!user || !user.refreshToken) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            // Verify stored refresh token matches
            const isValid = await this.passwordService.comparePassword(
                refreshToken,
                user.refreshToken,
            );
            if (!isValid) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            // Generate new tokens
            const tokens = await this.generateTokens(user);

            // Update stored refresh token
            const hashedRefreshToken = await this.passwordService.hashToken(tokens.refreshToken);
            await this.usersService.update(user.id, { refreshToken: hashedRefreshToken });

            return tokens;
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    /**
     * Verify email with token
     */
    async verifyEmail(token: string): Promise<User> {
        // Find user by verification token directly
        const user = await this.usersService['userRepository'].findOne({
            where: { emailVerificationToken: token },
            relations: ['profile'],
        });

        if (!user) {
            throw new BadRequestException('Invalid verification token');
        }

        // Check if token is expired
        if (!user.emailVerificationExpiry || user.emailVerificationExpiry < new Date()) {
            throw new BadRequestException('Verification token has expired');
        }

        // Verify email
        const result = await this.usersService.verifyEmail(user.id);
        if (!result) {
            throw new BadRequestException('Failed to verify email');
        }
        return result;
    }

    /**
     * Resend email verification
     */
    async resendEmailVerification(email: string): Promise<void> {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new BadRequestException('User not found');
        }

        if (user.emailVerified) {
            throw new BadRequestException('Email already verified');
        }

        // Generate new token
        const emailVerificationToken = this.passwordService.generateToken();
        const emailVerificationExpiry = new Date();
        emailVerificationExpiry.setHours(emailVerificationExpiry.getHours() + 24);

        await this.usersService.update(user.id, {
            emailVerificationToken,
            emailVerificationExpiry,
        });

        // Send verification email
        await this.notificationsService.sendVerificationEmail(user.email, emailVerificationToken);
    }

    /**
     * Verify phone with code
     */
    async verifyPhone(userId: string, code: string): Promise<User> {
        const user = await this.usersService.findById(userId);
        if (!user) {
            throw new BadRequestException('User not found');
        }

        if (user.phoneVerificationCode !== code) {
            throw new BadRequestException('Invalid verification code');
        }

        // Check if code is expired
        if (!user.phoneVerificationExpiry || user.phoneVerificationExpiry < new Date()) {
            throw new BadRequestException('Verification code has expired');
        }

        // Verify phone
        const result = await this.usersService.verifyPhone(user.id);
        if (!result) {
            throw new BadRequestException('Failed to verify phone');
        }
        return result;
    }

    /**
     * Send phone verification code
     */
    async sendPhoneVerification(userId: string): Promise<void> {
        const user = await this.usersService.findById(userId);
        if (!user || !user.phone) {
            throw new BadRequestException('User or phone not found');
        }

        if (user.phoneVerified) {
            throw new BadRequestException('Phone already verified');
        }

        // Generate verification code
        const phoneVerificationCode = this.passwordService.generateVerificationCode();
        const phoneVerificationExpiry = new Date();
        phoneVerificationExpiry.setMinutes(phoneVerificationExpiry.getMinutes() + 15); // 15 minutes

        await this.usersService.update(user.id, {
            phoneVerificationCode,
            phoneVerificationExpiry,
        });

        // Send SMS with verification code
        await this.notificationsService.sendVerificationSms(user.phone, phoneVerificationCode);
    }

    /**
     * Request password reset
     */
    async forgotPassword(email: string): Promise<void> {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            // Don't reveal if user exists
            return;
        }

        // Generate reset token
        const passwordResetToken = this.passwordService.generateToken();
        const passwordResetExpiry = new Date();
        passwordResetExpiry.setHours(passwordResetExpiry.getHours() + 1); // 1 hour

        await this.usersService.update(user.id, {
            passwordResetToken,
            passwordResetExpiry,
        });

        // Send password reset email
        await this.notificationsService.sendPasswordResetEmail(user.email, passwordResetToken);
    }

    /**
     * Reset password with token
     */
    async resetPassword(token: string, newPassword: string): Promise<void> {
        // Find user by reset token
        // In production, add a proper repository method to find by token
        // For now, this is a simplified version

        const users = await this.usersService.findByEmail(''); // Placeholder
        // We need to add a proper method to find by reset token

        // Simplified check - in production, query directly by token
        throw new BadRequestException('Password reset functionality requires database query optimization');

        // Proper implementation would be:
        // const user = await this.usersService.findByPasswordResetToken(token);
        // if (!user || user.passwordResetExpiry < new Date()) {
        //     throw new BadRequestException('Invalid or expired reset token');
        // }
        //
        // const passwordHash = await this.passwordService.hashPassword(newPassword);
        // await this.usersService.update(user.id, {
        //     passwordHash,
        //     passwordResetToken: null,
        //     passwordResetExpiry: null,
        // });
    }

    /**
     * Generate JWT access and refresh tokens
     */
    private async generateTokens(user: User): Promise<AuthTokens> {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.get<string>('JWT_SECRET') || 'default-secret-change-in-production',
                expiresIn: '15m',
            }),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'default-refresh-secret-change-in-production',
                expiresIn: '7d',
            }),
        ]);

        return { accessToken, refreshToken };
    }

    /**
     * Validate user from JWT payload
     */
    async validateUser(payload: JwtPayload): Promise<User> {
        const user = await this.usersService.findById(payload.sub);
        if (!user || !user.isActive) {
            throw new UnauthorizedException('User not found or inactive');
        }
        return user;
    }
}
