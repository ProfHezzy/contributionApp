import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

export enum KycDocumentType {
    PASSPORT = 'passport',
    NATIONAL_ID = 'national_id',
    DRIVERS_LICENSE = 'drivers_license',
    RESIDENCE_PERMIT = 'residence_permit',
}

export enum KycStatus {
    PENDING = 'pending',
    UNDER_REVIEW = 'under_review',
    APPROVED = 'approved',
    REJECTED = 'rejected',
}

@Entity('kyc_documents')
export class KycDocument extends BaseEntity {
    @Column({ name: 'user_id' })
    @Index()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({
        type: 'enum',
        enum: KycDocumentType,
        name: 'document_type',
    })
    documentType: KycDocumentType;

    @Column({ name: 'document_number' })
    documentNumber: string;

    @Column({ name: 'document_url' })
    documentUrl: string;

    @Column({ name: 'selfie_url', nullable: true })
    selfieUrl?: string;

    @Column({
        type: 'enum',
        enum: KycStatus,
        default: KycStatus.PENDING,
    })
    status: KycStatus;

    @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
    verifiedAt?: Date;

    @Column({ name: 'rejection_reason', nullable: true })
    rejectionReason?: string;

    @Column({ name: 'verified_by', nullable: true })
    verifiedBy?: string;
}
