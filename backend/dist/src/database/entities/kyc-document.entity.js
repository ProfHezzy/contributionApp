"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KycDocument = exports.KycStatus = exports.KycDocumentType = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("./base.entity");
const user_entity_1 = require("./user.entity");
var KycDocumentType;
(function (KycDocumentType) {
    KycDocumentType["PASSPORT"] = "passport";
    KycDocumentType["NATIONAL_ID"] = "national_id";
    KycDocumentType["DRIVERS_LICENSE"] = "drivers_license";
    KycDocumentType["RESIDENCE_PERMIT"] = "residence_permit";
})(KycDocumentType || (exports.KycDocumentType = KycDocumentType = {}));
var KycStatus;
(function (KycStatus) {
    KycStatus["PENDING"] = "pending";
    KycStatus["UNDER_REVIEW"] = "under_review";
    KycStatus["APPROVED"] = "approved";
    KycStatus["REJECTED"] = "rejected";
})(KycStatus || (exports.KycStatus = KycStatus = {}));
let KycDocument = class KycDocument extends base_entity_1.BaseEntity {
    userId;
    user;
    documentType;
    documentNumber;
    documentUrl;
    selfieUrl;
    status;
    verifiedAt;
    rejectionReason;
    verifiedBy;
};
exports.KycDocument = KycDocument;
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], KycDocument.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], KycDocument.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: KycDocumentType,
        name: 'document_type',
    }),
    __metadata("design:type", String)
], KycDocument.prototype, "documentType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_number' }),
    __metadata("design:type", String)
], KycDocument.prototype, "documentNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_url' }),
    __metadata("design:type", String)
], KycDocument.prototype, "documentUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'selfie_url', nullable: true }),
    __metadata("design:type", String)
], KycDocument.prototype, "selfieUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: KycStatus,
        default: KycStatus.PENDING,
    }),
    __metadata("design:type", String)
], KycDocument.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'verified_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], KycDocument.prototype, "verifiedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rejection_reason', nullable: true }),
    __metadata("design:type", String)
], KycDocument.prototype, "rejectionReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'verified_by', nullable: true }),
    __metadata("design:type", String)
], KycDocument.prototype, "verifiedBy", void 0);
exports.KycDocument = KycDocument = __decorate([
    (0, typeorm_1.Entity)('kyc_documents')
], KycDocument);
//# sourceMappingURL=kyc-document.entity.js.map