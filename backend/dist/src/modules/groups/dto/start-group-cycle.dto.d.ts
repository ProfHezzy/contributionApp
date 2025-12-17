import { ContributionFrequency } from '../../../database/enums';
export declare class StartGroupCycleDto {
    amount: number;
    frequency: ContributionFrequency;
    startDate: string;
    currency?: string;
}
