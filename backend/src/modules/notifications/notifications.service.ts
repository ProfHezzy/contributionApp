import { Injectable } from '@nestjs/common';
import { EmailService } from './services/email.service';
import { SmsService } from './services/sms.service';

@Injectable()
export class NotificationsService {
    constructor(
        private readonly emailService: EmailService,
        private readonly smsService: SmsService,
    ) { }

    async sendWelcomeEmail(email: string, name: string): Promise<void> {
        await this.emailService.sendEmail({
            to: email,
            subject: 'Welcome to Financial Contribution Platform',
            template: 'welcome',
            context: { name },
        });
    }

    async sendVerificationEmail(email: string, code: string): Promise<void> {
        await this.emailService.sendEmail({
            to: email,
            subject: 'Verify your email address',
            template: 'verify-email',
            context: { code },
        });
    }

    async sendVerificationSms(phone: string, code: string): Promise<void> {
        await this.smsService.sendSms({
            to: phone,
            message: `Your verification code is: ${code}`,
        });
    }

    async sendPasswordResetEmail(email: string, token: string): Promise<void> {
        await this.emailService.sendEmail({
            to: email,
            subject: 'Reset your password',
            template: 'reset-password',
            context: { token },
        });
    }

    async sendGroupInvite(email: string, groupName: string, inviterName: string): Promise<void> {
        await this.emailService.sendEmail({
            to: email,
            subject: `You've been invited to join ${groupName}`,
            template: 'group-invite',
            context: { groupName, inviterName },
        });
    }
}
