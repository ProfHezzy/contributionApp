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
exports.GroupContribution = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("./base.entity");
const group_entity_1 = require("./group.entity");
const enums_1 = require("../enums");
let GroupContribution = class GroupContribution extends base_entity_1.BaseEntity {
    groupId;
    group;
    amount;
    frequency;
    payoutOrder;
    rules;
    currentCycle;
    totalCycles;
    cycleStartDate;
    nextPayoutDate;
};
exports.GroupContribution = GroupContribution;
__decorate([
    (0, typeorm_1.Column)({ name: 'group_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], GroupContribution.prototype, "groupId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => group_entity_1.Group, (group) => group.contributions),
    (0, typeorm_1.JoinColumn)({ name: 'group_id' }),
    __metadata("design:type", group_entity_1.Group)
], GroupContribution.prototype, "group", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 15,
        scale: 2,
    }),
    __metadata("design:type", Number)
], GroupContribution.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.ContributionFrequency,
    }),
    __metadata("design:type", String)
], GroupContribution.prototype, "frequency", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'payout_order', type: 'json', nullable: true }),
    __metadata("design:type", Array)
], GroupContribution.prototype, "payoutOrder", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], GroupContribution.prototype, "rules", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'current_cycle', default: 1 }),
    __metadata("design:type", Number)
], GroupContribution.prototype, "currentCycle", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_cycles', nullable: true }),
    __metadata("design:type", Number)
], GroupContribution.prototype, "totalCycles", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cycle_start_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], GroupContribution.prototype, "cycleStartDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'next_payout_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], GroupContribution.prototype, "nextPayoutDate", void 0);
exports.GroupContribution = GroupContribution = __decorate([
    (0, typeorm_1.Entity)('group_contributions')
], GroupContribution);
//# sourceMappingURL=group-contribution.entity.js.map