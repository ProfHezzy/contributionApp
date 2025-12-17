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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletOwnershipGuard = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const wallet_entity_1 = require("../../../database/entities/wallet.entity");
let WalletOwnershipGuard = class WalletOwnershipGuard {
    walletRepository;
    constructor(walletRepository) {
        this.walletRepository = walletRepository;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const walletId = request.params.id;
        if (!user || !user.id) {
            throw new common_1.ForbiddenException('User not authenticated');
        }
        if (!walletId) {
            throw new common_1.ForbiddenException('Wallet ID not provided');
        }
        const wallet = await this.walletRepository.findOne({
            where: { id: walletId },
        });
        if (!wallet) {
            throw new common_1.NotFoundException('Wallet not found');
        }
        if (wallet.userId !== user.id) {
            throw new common_1.ForbiddenException('You do not have access to this wallet');
        }
        return true;
    }
};
exports.WalletOwnershipGuard = WalletOwnershipGuard;
exports.WalletOwnershipGuard = WalletOwnershipGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(wallet_entity_1.Wallet)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], WalletOwnershipGuard);
//# sourceMappingURL=wallet-ownership.guard.js.map