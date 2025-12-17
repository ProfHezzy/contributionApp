import { PaymentsService } from './payments.service';
import { InitializePaymentDto } from './dto/initialize-payment.dto';
import { WebhookDto } from './dto/webhook.dto';
import { User } from '../../database/entities/user.entity';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    initializeDeposit(user: User, initializeDto: InitializePaymentDto): Promise<{
        authorizationUrl: string;
        reference: string;
        accessCode: string;
    }>;
    verifyTransaction(reference: string, user: User): Promise<{
        status: string;
        message: string;
    }>;
    handleWebhook(webhookDto: WebhookDto): Promise<{
        status: string;
    }>;
}
