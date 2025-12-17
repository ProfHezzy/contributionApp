import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class PasswordService {
    private readonly saltRounds = 12;

    /**
     * Hash a plain text password using bcrypt
     * @param password Plain text password
     * @returns Hashed password
     */
    async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, this.saltRounds);
    }

    /**
     * Compare a plain text password with a hashed password
     * @param password Plain text password
     * @param hashedPassword Hashed password
     * @returns True if passwords match
     */
    async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
        return bcrypt.compare(password, hashedPassword);
    }

    /**
     * Generate a random verification token
     * @param length Token length (default: 32)
     * @returns Random hex string
     */
    generateToken(length: number = 32): string {
        return crypto.randomBytes(length).toString('hex');
    }

    /**
     * Generate a random 6-digit verification code
     * @returns 6-digit string
     */
    generateVerificationCode(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Hash a refresh token for storage
     * @param token Refresh token
     * @returns Hashed token
     */
    async hashToken(token: string): Promise<string> {
        return bcrypt.hash(token, this.saltRounds);
    }
}
