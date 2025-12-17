import { EmailService } from './services/email.service';
import { SmsService } from './services/sms.service';
export declare class NotificationsService {
    private readonly emailService;
    private readonly smsService;
    constructor(emailService: EmailService, smsService: SmsService);
    sendWelcomeEmail(email: string, name: string): Promise<void>;
    sendVerificationEmail(email: string, code: string): Promise<void>;
    sendVerificationSms(phone: string, code: string): Promise<void>;
    sendPasswordResetEmail(email: string, token: string): Promise<void>;
    sendGroupInvite(email: string, groupName: string, inviterName: string): Promise<void>;
}
