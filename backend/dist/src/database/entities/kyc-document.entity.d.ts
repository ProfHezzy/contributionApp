import { BaseEntity } from './base.entity';
import { User } from './user.entity';
export declare enum KycDocumentType {
    PASSPORT = "passport",
    NATIONAL_ID = "national_id",
    DRIVERS_LICENSE = "drivers_license",
    RESIDENCE_PERMIT = "residence_permit"
}
export declare enum KycStatus {
    PENDING = "pending",
    UNDER_REVIEW = "under_review",
    APPROVED = "approved",
    REJECTED = "rejected"
}
export declare class KycDocument extends BaseEntity {
    userId: string;
    user: User;
    documentType: KycDocumentType;
    documentNumber: string;
    documentUrl: string;
    selfieUrl?: string;
    status: KycStatus;
    verifiedAt?: Date;
    rejectionReason?: string;
    verifiedBy?: string;
}
