import { ContributionStatus, ContributionFrequency } from '../../../database/enums';
export declare class ContributionQueryDto {
    page?: number;
    limit?: number;
    status?: ContributionStatus;
    frequency?: ContributionFrequency;
    groupId?: string;
}
