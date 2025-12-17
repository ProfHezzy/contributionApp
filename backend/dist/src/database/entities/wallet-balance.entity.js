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
exports.WalletBalance = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("./base.entity");
const wallet_entity_1 = require("./wallet.entity");
let WalletBalance = class WalletBalance extends base_entity_1.BaseEntity {
    walletId;
    wallet;
    currency;
    availableBalance;
    lockedBalance;
};
exports.WalletBalance = WalletBalance;
__decorate([
    (0, typeorm_1.Column)({ name: 'wallet_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], WalletBalance.prototype, "walletId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => wallet_entity_1.Wallet, (wallet) => wallet.balances),
    (0, typeorm_1.JoinColumn)({ name: 'wallet_id' }),
    __metadata("design:type", wallet_entity_1.Wallet)
], WalletBalance.prototype, "wallet", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 3 }),
    __metadata("design:type", String)
], WalletBalance.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 15,
        scale: 2,
        default: 0,
        name: 'available_balance',
    }),
    __metadata("design:type", Number)
], WalletBalance.prototype, "availableBalance", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 15,
        scale: 2,
        default: 0,
        name: 'locked_balance',
    }),
    __metadata("design:type", Number)
], WalletBalance.prototype, "lockedBalance", void 0);
exports.WalletBalance = WalletBalance = __decorate([
    (0, typeorm_1.Entity)('wallet_balances')
], WalletBalance);
//# sourceMappingURL=wallet-balance.entity.js.map