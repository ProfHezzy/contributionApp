import { Module, Global } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { EmailService, MockEmailService } from './services/email.service';
import { SmsService, MockSmsService } from './services/sms.service';

@Global()
@Module({
    providers: [
        NotificationsService,
        {
            provide: EmailService,
            useClass: MockEmailService, // Can validly switch to SmtpEmailService based on ENV
        },
        {
            provide: SmsService,
            useClass: MockSmsService,
        },
    ],
    exports: [NotificationsService],
})
export class NotificationsModule { }
