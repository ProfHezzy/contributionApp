import { PaymentGateway, PaymentInitializationResponse, PaymentVerificationResponse } from './payment-gateway.service';
export declare class MockPaymentGateway extends PaymentGateway {
    initializePayment(amount: number, email: string, metadata?: any): Promise<PaymentInitializationResponse>;
    verifyTransaction(reference: string): Promise<PaymentVerificationResponse>;
}
