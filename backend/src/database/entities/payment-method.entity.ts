import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

export enum PaymentMethodType {
    CARD = 'card',
    BANK_ACCOUNT = 'bank_account',
    MOBILE_MONEY = 'mobile_money',
    CRYPTO = 'crypto',
}

export enum PaymentProvider {
    STRIPE = 'stripe',
    PLAID = 'plaid',
    FLUTTERWAVE = 'flutterwave',
    PAYSTACK = 'paystack',
}

@Entity('payment_methods')
export class PaymentMethod extends BaseEntity {
    @Column({ name: 'user_id' })
    @Index()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({
        type: 'enum',
        enum: PaymentMethodType,
    })
    type: PaymentMethodType;

    @Column({
        type: 'enum',
        enum: PaymentProvider,
    })
    provider: PaymentProvider;

    @Column({ type: 'json' })
    details: Record<string, any>;

    @Column({ name: 'is_default', default: false })
    isDefault: boolean;

    @Column({ name: 'is_verified', default: false })
    isVerified: boolean;

    @Column({ name: 'last_four', nullable: true, length: 4 })
    lastFour?: string;

    @Column({ name: 'expiry_date', type: 'date', nullable: true })
    expiryDate?: Date;

    @Column({ name: 'external_id', nullable: true })
    externalId?: string;
}
