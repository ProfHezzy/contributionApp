import { Repository, DataSource } from 'typeorm';
import { PaymentGateway } from './services/payment-gateway.service';
import { InitializePaymentDto } from './dto/initialize-payment.dto';
import { WalletsService } from '../wallets/wallets.service';
import { Transaction } from '../../database/entities/transaction.entity';
import { User } from '../../database/entities/user.entity';
export declare class PaymentsService {
    private readonly paymentGateway;
    private readonly walletsService;
    private readonly dataSource;
    private readonly transactionRepository;
    constructor(paymentGateway: PaymentGateway, walletsService: WalletsService, dataSource: DataSource, transactionRepository: Repository<Transaction>);
    initializeDeposit(user: User, initializeDto: InitializePaymentDto): Promise<{
        authorizationUrl: string;
        reference: string;
        accessCode: string;
    }>;
    verifyTransaction(reference: string, user?: User): Promise<{
        status: string;
        message: string;
    }>;
    handleWebhook(event: string, data: any): Promise<void>;
    private fulfillvalue;
}
