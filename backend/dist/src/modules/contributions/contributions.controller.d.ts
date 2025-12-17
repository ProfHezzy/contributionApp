import { ContributionsService } from './contributions.service';
import { CreateContributionDto } from './dto/create-contribution.dto';
import { CreatePayoutDto } from './dto/create-payout.dto';
import { UpdateContributionDto } from './dto/update-contribution.dto';
import { MakePaymentDto } from './dto/make-payment.dto';
import { ContributionQueryDto } from './dto/contribution-query.dto';
import { User } from '../../database/entities/user.entity';
export declare class ContributionsController {
    private readonly contributionsService;
    constructor(contributionsService: ContributionsService);
    createContribution(user: User, createDto: CreateContributionDto): Promise<{
        message: string;
        contribution: {
            id: string;
            frequency: import("../../database/enums").ContributionFrequency;
            amount: number;
            currency: string;
            startDate: Date;
            endDate: Date | undefined;
            status: import("../../database/enums").ContributionStatus;
            autoDebit: boolean;
            nextPaymentDate: Date | undefined;
            createdAt: Date;
        };
    }>;
    getUserContributions(user: User, query: ContributionQueryDto): Promise<{
        message: string;
        contributions: {
            id: string;
            frequency: import("../../database/enums").ContributionFrequency;
            amount: number;
            currency: string;
            startDate: Date;
            endDate: Date | undefined;
            status: import("../../database/enums").ContributionStatus;
            autoDebit: boolean;
            nextPaymentDate: Date | undefined;
            totalPaid: number;
            groupId: string | undefined;
            createdAt: Date;
        }[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    getContribution(id: string): Promise<{
        message: string;
        contribution: {
            id: string;
            userId: string;
            groupId: string | undefined;
            frequency: import("../../database/enums").ContributionFrequency;
            amount: number;
            currency: string;
            startDate: Date;
            endDate: Date | undefined;
            status: import("../../database/enums").ContributionStatus;
            autoDebit: boolean;
            nextPaymentDate: Date | undefined;
            totalPaid: number;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    updateContribution(id: string, updateDto: UpdateContributionDto): Promise<{
        message: string;
        contribution: {
            id: string;
            amount: number;
            endDate: Date | undefined;
            autoDebit: boolean;
            updatedAt: Date;
        };
    }>;
    pauseContribution(id: string): Promise<{
        message: string;
        contribution: {
            id: string;
            status: import("../../database/enums").ContributionStatus;
            updatedAt: Date;
        };
    }>;
    resumeContribution(id: string): Promise<{
        message: string;
        contribution: {
            id: string;
            status: import("../../database/enums").ContributionStatus;
            updatedAt: Date;
        };
    }>;
    cancelContribution(id: string): Promise<{
        message: string;
        contribution: {
            id: string;
            status: import("../../database/enums").ContributionStatus;
            updatedAt: Date;
        };
    }>;
    getPaymentHistory(id: string): Promise<{
        message: string;
        payments: {
            id: string;
            amount: number;
            dueDate: Date;
            paidDate: Date | undefined;
            status: import("../../database/entities").PaymentStatus;
            transactionId: string | undefined;
            reminderSent: boolean;
            createdAt: Date;
        }[];
    }>;
    makePayment(user: User, id: string, paymentDto: MakePaymentDto): Promise<{
        message: string;
        payment: {
            id: string;
            amount: number;
            paidDate: Date | undefined;
            status: import("../../database/entities").PaymentStatus;
            transactionId: string | undefined;
        };
    }>;
    getPayoutHistory(id: string): Promise<{
        message: string;
        payouts: {
            id: string;
            amount: number;
            payoutDate: Date;
            status: import("../../database/entities").PayoutStatus;
            recipientUserId: string;
            transactionId: string | undefined;
            processedAt: Date | undefined;
            createdAt: Date;
        }[];
    }>;
    processPayout(user: User, payoutDto: CreatePayoutDto): Promise<{
        message: string;
        payout: {
            id: string;
            amount: number;
            status: import("../../database/entities").PayoutStatus;
            recipientUserId: string;
            processedAt: Date | undefined;
        };
    }>;
}
