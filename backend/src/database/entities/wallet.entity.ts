import { Entity, Column, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { WalletBalance } from './wallet-balance.entity';
import { Transaction } from './transaction.entity';

@Entity('wallets')
export class Wallet extends BaseEntity {
    @Column({ name: 'user_id' })
    @Index()
    userId: string;

    @ManyToOne(() => User, (user) => user.wallets)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ length: 3 })
    currency: string;

    @Column({
        type: 'decimal',
        precision: 15,
        scale: 2,
        default: 0,
    })
    balance: number;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @OneToMany(() => WalletBalance, (balance) => balance.wallet)
    balances: WalletBalance[];

    @OneToMany(() => Transaction, (transaction) => transaction.wallet)
    transactions: Transaction[];
}
