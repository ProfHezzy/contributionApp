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
exports.Payout = exports.PayoutStatus = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("./base.entity");
const contribution_entity_1 = require("./contribution.entity");
const transaction_entity_1 = require("./transaction.entity");
var PayoutStatus;
(function (PayoutStatus) {
    PayoutStatus["PENDING"] = "pending";
    PayoutStatus["PROCESSING"] = "processing";
    PayoutStatus["COMPLETED"] = "completed";
    PayoutStatus["FAILED"] = "failed";
})(PayoutStatus || (exports.PayoutStatus = PayoutStatus = {}));
let Payout = class Payout extends base_entity_1.BaseEntity {
    contributionId;
    contribution;
    transactionId;
    transaction;
    amount;
    payoutDate;
    status;
    recipientUserId;
    processedAt;
};
exports.Payout = Payout;
__decorate([
    (0, typeorm_1.Column)({ name: 'contribution_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Payout.prototype, "contributionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => contribution_entity_1.Contribution, (contribution) => contribution.payouts),
    (0, typeorm_1.JoinColumn)({ name: 'contribution_id' }),
    __metadata("design:type", contribution_entity_1.Contribution)
], Payout.prototype, "contribution", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'transaction_id', nullable: true }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Payout.prototype, "transactionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => transaction_entity_1.Transaction),
    (0, typeorm_1.JoinColumn)({ name: 'transaction_id' }),
    __metadata("design:type", transaction_entity_1.Transaction)
], Payout.prototype, "transaction", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 15,
        scale: 2,
    }),
    __metadata("design:type", Number)
], Payout.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'payout_date', type: 'date' }),
    __metadata("design:type", Date)
], Payout.prototype, "payoutDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: PayoutStatus,
        default: PayoutStatus.PENDING,
    }),
    __metadata("design:type", String)
], Payout.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'recipient_user_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Payout.prototype, "recipientUserId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'processed_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payout.prototype, "processedAt", void 0);
exports.Payout = Payout = __decorate([
    (0, typeorm_1.Entity)('payouts')
], Payout);
//# sourceMappingURL=payout.entity.js.map