export interface EmailOptions {
    to: string;
    subject: string;
    template: string;
    context: any;
}
export declare abstract class EmailService {
    abstract sendEmail(options: EmailOptions): Promise<void>;
}
export declare class MockEmailService extends EmailService {
    sendEmail(options: EmailOptions): Promise<void>;
}
