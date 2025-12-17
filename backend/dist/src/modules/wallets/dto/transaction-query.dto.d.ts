import { TransactionType, TransactionStatus } from '../../../database/entities/transaction.entity';
export declare class TransactionQueryDto {
    page?: number;
    limit?: number;
    type?: TransactionType;
    status?: TransactionStatus;
}
