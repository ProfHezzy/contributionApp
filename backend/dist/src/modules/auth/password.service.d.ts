export declare class PasswordService {
    private readonly saltRounds;
    hashPassword(password: string): Promise<string>;
    comparePassword(password: string, hashedPassword: string): Promise<boolean>;
    generateToken(length?: number): string;
    generateVerificationCode(): string;
    hashToken(token: string): Promise<string>;
}
