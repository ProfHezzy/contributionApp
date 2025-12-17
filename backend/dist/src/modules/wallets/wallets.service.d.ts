import { Repository, DataSource } from 'typeorm';
import { Wallet } from '../../database/entities/wallet.entity';
import { WalletBalance } from '../../database/entities/wallet-balance.entity';
import { Transaction } from '../../database/entities/transaction.entity';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
export declare class WalletsService {
    private readonly walletRepository;
    private readonly walletBalanceRepository;
    private readonly transactionRepository;
    private readonly dataSource;
    constructor(walletRepository: Repository<Wallet>, walletBalanceRepository: Repository<WalletBalance>, transactionRepository: Repository<Transaction>, dataSource: DataSource);
    createWallet(userId: string, createWalletDto: CreateWalletDto): Promise<Wallet>;
    findWalletById(walletId: string): Promise<Wallet>;
    findUserWallets(userId: string): Promise<Wallet[]>;
    findWalletByUserId(userId: string): Promise<Wallet | null>;
    getWalletBalance(walletId: string): Promise<{
        wallet: Wallet;
        balanceDetails: WalletBalance | null;
        totalBalance: number;
    }>;
    getTransactions(walletId: string, query: TransactionQueryDto): Promise<{
        transactions: Transaction[];
        total: number;
        page: number;
        limit: number;
        hasNext: boolean;
        hasPrev: boolean;
    }>;
    transfer(userId: string, transferDto: TransferDto): Promise<{
        sourceTransaction: Transaction;
        destinationTransaction: Transaction;
    }>;
    private updateWalletBalance;
    private generateReference;
}
