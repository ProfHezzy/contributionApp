import { Injectable } from '@nestjs/common';

export enum PaymentStatus {
    PENDING = 'pending',
    SUCCESS = 'success',
    FAILED = 'failed',
    ABANDONED = 'abandoned',
}

export interface PaymentInitializationResponse {
    authorizationUrl: string;
    accessCode: string;
    reference: string;
}

export interface PaymentVerificationResponse {
    status: PaymentStatus;
    reference: string;
    amount: number;
    currency: string;
    gatewayResponse?: string;
    card?: {
        last4: string;
        brand: string;
        exp_month: string;
        exp_year: string;
        token?: string;
    };
}

@Injectable()
export abstract class PaymentGateway {
    abstract initializePayment(
        amount: number,
        email: string,
        metadata?: any,
    ): Promise<PaymentInitializationResponse>;

    abstract verifyTransaction(reference: string): Promise<PaymentVerificationResponse>;
}
