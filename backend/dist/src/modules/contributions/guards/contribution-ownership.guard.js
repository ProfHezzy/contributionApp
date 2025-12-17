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
exports.ContributionOwnershipGuard = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const contribution_entity_1 = require("../../../database/entities/contribution.entity");
let ContributionOwnershipGuard = class ContributionOwnershipGuard {
    contributionRepository;
    constructor(contributionRepository) {
        this.contributionRepository = contributionRepository;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const contributionId = request.params.id;
        if (!user || !user.id) {
            throw new common_1.ForbiddenException('User not authenticated');
        }
        if (!contributionId) {
            throw new common_1.ForbiddenException('Contribution ID not provided');
        }
        const contribution = await this.contributionRepository.findOne({
            where: { id: contributionId },
        });
        if (!contribution) {
            throw new common_1.NotFoundException('Contribution not found');
        }
        if (contribution.userId !== user.id) {
            throw new common_1.ForbiddenException('You do not have access to this contribution');
        }
        return true;
    }
};
exports.ContributionOwnershipGuard = ContributionOwnershipGuard;
exports.ContributionOwnershipGuard = ContributionOwnershipGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(contribution_entity_1.Contribution)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ContributionOwnershipGuard);
//# sourceMappingURL=contribution-ownership.guard.js.map