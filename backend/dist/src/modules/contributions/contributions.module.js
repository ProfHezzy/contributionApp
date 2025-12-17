"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContributionsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const contributions_controller_1 = require("./contributions.controller");
const contributions_service_1 = require("./contributions.service");
const contribution_entity_1 = require("../../database/entities/contribution.entity");
const contribution_payment_entity_1 = require("../../database/entities/contribution-payment.entity");
const payout_entity_1 = require("../../database/entities/payout.entity");
const contribution_ownership_guard_1 = require("./guards/contribution-ownership.guard");
const wallets_module_1 = require("../wallets/wallets.module");
let ContributionsModule = class ContributionsModule {
};
exports.ContributionsModule = ContributionsModule;
exports.ContributionsModule = ContributionsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([contribution_entity_1.Contribution, contribution_payment_entity_1.ContributionPayment, payout_entity_1.Payout]),
            wallets_module_1.WalletsModule,
        ],
        controllers: [contributions_controller_1.ContributionsController],
        providers: [contributions_service_1.ContributionsService, contribution_ownership_guard_1.ContributionOwnershipGuard],
        exports: [contributions_service_1.ContributionsService],
    })
], ContributionsModule);
//# sourceMappingURL=contributions.module.js.map