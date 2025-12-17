import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { WalletBalance } from './wallet-balance.entity';
import { Transaction } from './transaction.entity';
export declare class Wallet extends BaseEntity {
    userId: string;
    user: User;
    currency: string;
    balance: number;
    isActive: boolean;
    balances: WalletBalance[];
    transactions: Transaction[];
}
