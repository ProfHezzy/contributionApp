import { Injectable } from '@nestjs/common';

export interface SmsOptions {
    to: string;
    message: string;
}

@Injectable()
export abstract class SmsService {
    abstract sendSms(options: SmsOptions): Promise<void>;
}

@Injectable()
export class MockSmsService extends SmsService {
    async sendSms(options: SmsOptions): Promise<void> {
        console.log('---------------------------------------------------');
        console.log(`[MockSmsService] Sending SMS to: ${options.to}`);
        console.log(`Message: ${options.message}`);
        console.log('---------------------------------------------------');
    }
}
