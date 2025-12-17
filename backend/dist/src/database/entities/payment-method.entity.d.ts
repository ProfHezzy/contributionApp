import { BaseEntity } from './base.entity';
import { User } from './user.entity';
export declare enum PaymentMethodType {
    CARD = "card",
    BANK_ACCOUNT = "bank_account",
    MOBILE_MONEY = "mobile_money",
    CRYPTO = "crypto"
}
export declare enum PaymentProvider {
    STRIPE = "stripe",
    PLAID = "plaid",
    FLUTTERWAVE = "flutterwave",
    PAYSTACK = "paystack"
}
export declare class PaymentMethod extends BaseEntity {
    userId: string;
    user: User;
    type: PaymentMethodType;
    provider: PaymentProvider;
    details: Record<string, any>;
    isDefault: boolean;
    isVerified: boolean;
    lastFour?: string;
    expiryDate?: Date;
    externalId?: string;
}
