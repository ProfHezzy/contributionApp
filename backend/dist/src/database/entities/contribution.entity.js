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
exports.Contribution = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("./base.entity");
const user_entity_1 = require("./user.entity");
const group_entity_1 = require("./group.entity");
const contribution_payment_entity_1 = require("./contribution-payment.entity");
const payout_entity_1 = require("./payout.entity");
const enums_1 = require("../enums");
let Contribution = class Contribution extends base_entity_1.BaseEntity {
    userId;
    user;
    groupId;
    group;
    frequency;
    amount;
    currency;
    startDate;
    endDate;
    status;
    autoDebit;
    nextPaymentDate;
    totalPaid;
    payments;
    payouts;
};
exports.Contribution = Contribution;
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Contribution.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], Contribution.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'group_id', nullable: true }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Contribution.prototype, "groupId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => group_entity_1.Group),
    (0, typeorm_1.JoinColumn)({ name: 'group_id' }),
    __metadata("design:type", group_entity_1.Group)
], Contribution.prototype, "group", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.ContributionFrequency,
    }),
    __metadata("design:type", String)
], Contribution.prototype, "frequency", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 15,
        scale: 2,
    }),
    __metadata("design:type", Number)
], Contribution.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 3 }),
    __metadata("design:type", String)
], Contribution.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_date', type: 'date' }),
    __metadata("design:type", Date)
], Contribution.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Contribution.prototype, "endDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.ContributionStatus,
        default: enums_1.ContributionStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], Contribution.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'auto_debit', default: false }),
    __metadata("design:type", Boolean)
], Contribution.prototype, "autoDebit", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'next_payment_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Contribution.prototype, "nextPaymentDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_paid', type: 'decimal', precision: 15, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Contribution.prototype, "totalPaid", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => contribution_payment_entity_1.ContributionPayment, (payment) => payment.contribution),
    __metadata("design:type", Array)
], Contribution.prototype, "payments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => payout_entity_1.Payout, (payout) => payout.contribution),
    __metadata("design:type", Array)
], Contribution.prototype, "payouts", void 0);
exports.Contribution = Contribution = __decorate([
    (0, typeorm_1.Entity)('contributions')
], Contribution);
//# sourceMappingURL=contribution.entity.js.map