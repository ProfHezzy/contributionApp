import { Injectable } from '@nestjs/common';
import { PaymentGateway, PaymentInitializationResponse, PaymentVerificationResponse, PaymentStatus } from './payment-gateway.service';

@Injectable()
export class MockPaymentGateway extends PaymentGateway {
    async initializePayment(
        amount: number,
        email: string,
        metadata?: any,
    ): Promise<PaymentInitializationResponse> {
        const reference = `MOCK-REF-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const saveCardParam = metadata?.saveCard ? '&save_card=true' : '';
        return {
            authorizationUrl: `http://localhost:3000/mock-checkout?amount=${amount}&ref=${reference}${saveCardParam}`,
            accessCode: `MOCK-ACCESS-${Date.now()}`,
            reference,
        };
    }

    async verifyTransaction(reference: string): Promise<PaymentVerificationResponse> {
        // Simulate successful verification for test references
        // In a real mock, we might store state or check ref format
        return {
            status: PaymentStatus.SUCCESS,
            reference,
            amount: 5000, // This would ideally come from stored state
            currency: 'NGN',
            gatewayResponse: 'Successful',
            card: {
                last4: '4242',
                brand: 'visa',
                exp_month: '12',
                exp_year: '30',
                token: `MOCK-TOK-${reference}`,
            },
        };
    }
}
