import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { VerifyPhoneDto } from './dto/verify-phone.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { User } from '../../database/entities/user.entity';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<{
        message: string;
        userId: string;
    }>;
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        message: string;
        user: {
            id: string;
            email: string;
            role: import("../../database/enums").UserRole;
            emailVerified: boolean;
            phoneVerified: boolean;
        };
    }>;
    logout(user: User): Promise<{
        message: string;
    }>;
    refreshToken(refreshTokenDto: RefreshTokenDto): Promise<{
        accessToken: string;
        refreshToken: string;
        message: string;
    }>;
    verifyEmail(verifyEmailDto: VerifyEmailDto): Promise<{
        message: string;
    }>;
    resendVerification({ email }: {
        email: string;
    }): Promise<{
        message: string;
    }>;
    verifyPhone(user: User, verifyPhoneDto: VerifyPhoneDto): Promise<{
        message: string;
    }>;
    sendPhoneVerification(user: User): Promise<{
        message: string;
    }>;
    forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    getCurrentUser(user: User): Promise<{
        id: string;
        email: string;
        phone: string | undefined;
        role: import("../../database/enums").UserRole;
        emailVerified: boolean;
        phoneVerified: boolean;
        isActive: boolean;
        lastLogin: Date | undefined;
        createdAt: Date;
    }>;
}
