import { ContributionFrequency } from '../../../database/enums';
export declare class CreateContributionDto {
    frequency: ContributionFrequency;
    amount: number;
    currency: string;
    startDate: string;
    endDate?: string;
    autoDebit?: boolean;
    groupId?: string;
}
