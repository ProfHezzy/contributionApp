import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Wallet } from './wallet.entity';

@Entity('wallet_balances')
export class WalletBalance extends BaseEntity {
    @Column({ name: 'wallet_id' })
    @Index()
    walletId: string;

    @ManyToOne(() => Wallet, (wallet) => wallet.balances)
    @JoinColumn({ name: 'wallet_id' })
    wallet: Wallet;

    @Column({ length: 3 })
    currency: string;

    @Column({
        type: 'decimal',
        precision: 15,
        scale: 2,
        default: 0,
        name: 'available_balance',
    })
    availableBalance: number;

    @Column({
        type: 'decimal',
        precision: 15,
        scale: 2,
        default: 0,
        name: 'locked_balance',
    })
    lockedBalance: number;
}
