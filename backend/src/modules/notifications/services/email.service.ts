import { Injectable } from '@nestjs/common';

export interface EmailOptions {
    to: string;
    subject: string;
    template: string;
    context: any;
}

@Injectable()
export abstract class EmailService {
    abstract sendEmail(options: EmailOptions): Promise<void>;
}

@Injectable()
export class MockEmailService extends EmailService {
    async sendEmail(options: EmailOptions): Promise<void> {
        console.log('---------------------------------------------------');
        console.log(`[MockEmailService] Sending email to: ${options.to}`);
        console.log(`Subject: ${options.subject}`);
        console.log(`Template: ${options.template}`);
        console.log('Context:', JSON.stringify(options.context, null, 2));
        console.log('---------------------------------------------------');
    }
}
