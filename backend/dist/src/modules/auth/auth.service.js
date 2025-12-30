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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const users_service_1 = require("../users/users.service");
const password_service_1 = require("./password.service");
const notifications_service_1 = require("../notifications/notifications.service");
let AuthService = class AuthService {
    usersService;
    passwordService;
    jwtService;
    configService;
    notificationsService;
    constructor(usersService, passwordService, jwtService, configService, notificationsService) {
        this.usersService = usersService;
        this.passwordService = passwordService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.notificationsService = notificationsService;
    }
    async register(registerDto) {
        const existingUser = await this.usersService.findByEmail(registerDto.email);
        if (existingUser) {
            throw new common_1.ConflictException('User with this email already exists');
        }
        if (registerDto.phone) {
            const existingPhone = await this.usersService.findByPhone(registerDto.phone);
            if (existingPhone) {
                throw new common_1.ConflictException('User with this phone number already exists');
            }
        }
        const passwordHash = await this.passwordService.hashPassword(registerDto.password);
        const emailVerificationToken = this.passwordService.generateToken();
        const emailVerificationExpiry = new Date();
        emailVerificationExpiry.setHours(emailVerificationExpiry.getHours() + 24);
        const user = await this.usersService.create({
            email: registerDto.email,
            phone: registerDto.phone,
            passwordHash,
            emailVerificationToken,
            emailVerificationExpiry,
        }, {
            firstName: registerDto.firstName,
            lastName: registerDto.lastName,
        });
        const firstName = user.profile?.firstName || 'User';
        await this.notificationsService.sendWelcomeEmail(user.email, firstName);
        await this.notificationsService.sendVerificationEmail(user.email, emailVerificationToken);
        return user;
    }
    async login(loginDto) {
        const user = await this.usersService.findByEmailOrPhone(loginDto.emailOrPhone);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isPasswordValid = await this.passwordService.comparePassword(loginDto.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Account is deactivated');
        }
        const tokens = await this.generateTokens(user);
        const hashedRefreshToken = await this.passwordService.hashToken(tokens.refreshToken);
        await this.usersService.update(user.id, { refreshToken: hashedRefreshToken });
        await this.usersService.updateLastLogin(user.id);
        return { user, tokens };
    }
    async logout(userId) {
        await this.usersService.update(userId, { refreshToken: undefined });
    }
    async refreshToken(refreshToken) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
            const user = await this.usersService.findById(payload.sub);
            if (!user || !user.refreshToken) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            const isValid = await this.passwordService.comparePassword(refreshToken, user.refreshToken);
            if (!isValid) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            const tokens = await this.generateTokens(user);
            const hashedRefreshToken = await this.passwordService.hashToken(tokens.refreshToken);
            await this.usersService.update(user.id, { refreshToken: hashedRefreshToken });
            return tokens;
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async verifyEmail(token) {
        const user = await this.usersService.findByEmail(token);
        if (!user || user.emailVerificationToken !== token) {
            throw new common_1.BadRequestException('Invalid verification token');
        }
        if (!user.emailVerificationExpiry || user.emailVerificationExpiry < new Date()) {
            throw new common_1.BadRequestException('Verification token has expired');
        }
        const result = await this.usersService.verifyEmail(user.id);
        if (!result) {
            throw new common_1.BadRequestException('Failed to verify email');
        }
        return result;
    }
    async resendEmailVerification(email) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        if (user.emailVerified) {
            throw new common_1.BadRequestException('Email already verified');
        }
        const emailVerificationToken = this.passwordService.generateToken();
        const emailVerificationExpiry = new Date();
        emailVerificationExpiry.setHours(emailVerificationExpiry.getHours() + 24);
        await this.usersService.update(user.id, {
            emailVerificationToken,
            emailVerificationExpiry,
        });
        await this.notificationsService.sendVerificationEmail(user.email, emailVerificationToken);
    }
    async verifyPhone(userId, code) {
        const user = await this.usersService.findById(userId);
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        if (user.phoneVerificationCode !== code) {
            throw new common_1.BadRequestException('Invalid verification code');
        }
        if (!user.phoneVerificationExpiry || user.phoneVerificationExpiry < new Date()) {
            throw new common_1.BadRequestException('Verification code has expired');
        }
        const result = await this.usersService.verifyPhone(user.id);
        if (!result) {
            throw new common_1.BadRequestException('Failed to verify phone');
        }
        return result;
    }
    async sendPhoneVerification(userId) {
        const user = await this.usersService.findById(userId);
        if (!user || !user.phone) {
            throw new common_1.BadRequestException('User or phone not found');
        }
        if (user.phoneVerified) {
            throw new common_1.BadRequestException('Phone already verified');
        }
        const phoneVerificationCode = this.passwordService.generateVerificationCode();
        const phoneVerificationExpiry = new Date();
        phoneVerificationExpiry.setMinutes(phoneVerificationExpiry.getMinutes() + 15);
        await this.usersService.update(user.id, {
            phoneVerificationCode,
            phoneVerificationExpiry,
        });
        await this.notificationsService.sendVerificationSms(user.phone, phoneVerificationCode);
    }
    async forgotPassword(email) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            return;
        }
        const passwordResetToken = this.passwordService.generateToken();
        const passwordResetExpiry = new Date();
        passwordResetExpiry.setHours(passwordResetExpiry.getHours() + 1);
        await this.usersService.update(user.id, {
            passwordResetToken,
            passwordResetExpiry,
        });
        await this.notificationsService.sendPasswordResetEmail(user.email, passwordResetToken);
    }
    async resetPassword(token, newPassword) {
        const users = await this.usersService.findByEmail('');
        throw new common_1.BadRequestException('Password reset functionality requires database query optimization');
    }
    async generateTokens(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('JWT_SECRET') || 'default-secret-change-in-production',
                expiresIn: '15m',
            }),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('JWT_REFRESH_SECRET') || 'default-refresh-secret-change-in-production',
                expiresIn: '7d',
            }),
        ]);
        return { accessToken, refreshToken };
    }
    async validateUser(payload) {
        const user = await this.usersService.findById(payload.sub);
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('User not found or inactive');
        }
        return user;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        password_service_1.PasswordService,
        jwt_1.JwtService,
        config_1.ConfigService,
        notifications_service_1.NotificationsService])
], AuthService);
//# sourceMappingURL=auth.service.js.map