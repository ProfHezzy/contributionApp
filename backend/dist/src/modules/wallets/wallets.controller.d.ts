import { WalletsService } from './wallets.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { User } from '../../database/entities/user.entity';
export declare class WalletsController {
    private readonly walletsService;
    constructor(walletsService: WalletsService);
    createWallet(user: User, createWalletDto: CreateWalletDto): Promise<{
        message: string;
        wallet: {
            id: string;
            currency: string;
            balance: number;
            isActive: boolean;
            createdAt: Date;
        };
    }>;
    getUserWallets(user: User): Promise<{
        message: string;
        wallets: {
            id: string;
            currency: string;
            balance: number;
            isActive: boolean;
            createdAt: Date;
        }[];
    }>;
    getWallet(id: string): Promise<{
        message: string;
        wallet: {
            id: string;
            userId: string;
            currency: string;
            balance: number;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    getWalletBalance(id: string): Promise<{
        message: string;
        currency: string;
        totalBalance: number;
        availableBalance: number;
        lockedBalance: number;
    }>;
    getTransactions(id: string, query: TransactionQueryDto): Promise<{
        message: string;
        transactions: {
            id: string;
            type: import("../../database/entities").TransactionType;
            amount: number;
            currency: string;
            status: import("../../database/entities").TransactionStatus;
            reference: string;
            description: string | undefined;
            createdAt: Date;
            metadata: Record<string, any> | undefined;
        }[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    transfer(user: User, transferDto: TransferDto): Promise<{
        message: string;
        transfer: {
            amount: number;
            fromWalletId: string;
            toWalletId: string;
            sourceTransactionId: string;
            destinationTransactionId: string;
            reference: string;
            status: import("../../database/entities").TransactionStatus;
        };
    }>;
}
