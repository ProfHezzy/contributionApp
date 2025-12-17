import { BaseEntity } from './base.entity';
import { Wallet } from './wallet.entity';
export declare class WalletBalance extends BaseEntity {
    walletId: string;
    wallet: Wallet;
    currency: string;
    availableBalance: number;
    lockedBalance: number;
}
