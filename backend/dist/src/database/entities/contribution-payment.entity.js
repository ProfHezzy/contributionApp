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
exports.ContributionPayment = exports.PaymentStatus = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("./base.entity");
const contribution_entity_1 = require("./contribution.entity");
const transaction_entity_1 = require("./transaction.entity");
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "pending";
    PaymentStatus["PAID"] = "paid";
    PaymentStatus["OVERDUE"] = "overdue";
    PaymentStatus["FAILED"] = "failed";
    PaymentStatus["CANCELLED"] = "cancelled";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
let ContributionPayment = class ContributionPayment extends base_entity_1.BaseEntity {
    contributionId;
    contribution;
    transactionId;
    transaction;
    amount;
    dueDate;
    paidDate;
    status;
    reminderSent;
};
exports.ContributionPayment = ContributionPayment;
__decorate([
    (0, typeorm_1.Column)({ name: 'contribution_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], ContributionPayment.prototype, "contributionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => contribution_entity_1.Contribution, (contribution) => contribution.payments),
    (0, typeorm_1.JoinColumn)({ name: 'contribution_id' }),
    __metadata("design:type", contribution_entity_1.Contribution)
], ContributionPayment.prototype, "contribution", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'transaction_id', nullable: true }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], ContributionPayment.prototype, "transactionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => transaction_entity_1.Transaction),
    (0, typeorm_1.JoinColumn)({ name: 'transaction_id' }),
    __metadata("design:type", transaction_entity_1.Transaction)
], ContributionPayment.prototype, "transaction", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 15,
        scale: 2,
    }),
    __metadata("design:type", Number)
], ContributionPayment.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'due_date', type: 'date' }),
    __metadata("design:type", Date)
], ContributionPayment.prototype, "dueDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'paid_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], ContributionPayment.prototype, "paidDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING,
    }),
    __metadata("design:type", String)
], ContributionPayment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reminder_sent', default: false }),
    __metadata("design:type", Boolean)
], ContributionPayment.prototype, "reminderSent", void 0);
exports.ContributionPayment = ContributionPayment = __decorate([
    (0, typeorm_1.Entity)('contribution_payments')
], ContributionPayment);
//# sourceMappingURL=contribution-payment.entity.js.map