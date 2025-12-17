export interface SmsOptions {
    to: string;
    message: string;
}
export declare abstract class SmsService {
    abstract sendSms(options: SmsOptions): Promise<void>;
}
export declare class MockSmsService extends SmsService {
    sendSms(options: SmsOptions): Promise<void>;
}
