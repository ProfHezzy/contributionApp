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
export declare class AuthService {
    private readonly usersService;
    private readonly passwordService;
    private readonly jwtService;
    private readonly configService;
    private readonly notificationsService;
    constructor(usersService: UsersService, passwordService: PasswordService, jwtService: JwtService, configService: ConfigService, notificationsService: NotificationsService);
    register(registerDto: RegisterDto): Promise<User>;
    login(loginDto: LoginDto): Promise<{
        user: User;
        tokens: AuthTokens;
    }>;
    logout(userId: string): Promise<void>;
    refreshToken(refreshToken: string): Promise<AuthTokens>;
    verifyEmail(token: string): Promise<User>;
    resendEmailVerification(email: string): Promise<void>;
    verifyPhone(userId: string, code: string): Promise<User>;
    sendPhoneVerification(userId: string): Promise<void>;
    forgotPassword(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<void>;
    private generateTokens;
    validateUser(payload: JwtPayload): Promise<User>;
}
