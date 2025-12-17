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
exports.ContributionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contributions_service_1 = require("./contributions.service");
const create_contribution_dto_1 = require("./dto/create-contribution.dto");
const create_payout_dto_1 = require("./dto/create-payout.dto");
const update_contribution_dto_1 = require("./dto/update-contribution.dto");
const make_payment_dto_1 = require("./dto/make-payment.dto");
const contribution_query_dto_1 = require("./dto/contribution-query.dto");
const contribution_ownership_guard_1 = require("./guards/contribution-ownership.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const user_entity_1 = require("../../database/entities/user.entity");
let ContributionsController = class ContributionsController {
    contributionsService;
    constructor(contributionsService) {
        this.contributionsService = contributionsService;
    }
    async createContribution(user, createDto) {
        const contribution = await this.contributionsService.createContribution(user.id, createDto);
        return {
            message: 'Contribution created successfully',
            contribution: {
                id: contribution.id,
                frequency: contribution.frequency,
                amount: contribution.amount,
                currency: contribution.currency,
                startDate: contribution.startDate,
                endDate: contribution.endDate,
                status: contribution.status,
                autoDebit: contribution.autoDebit,
                nextPaymentDate: contribution.nextPaymentDate,
                createdAt: contribution.createdAt,
            },
        };
    }
    async getUserContributions(user, query) {
        const result = await this.contributionsService.findUserContributions(user.id, query);
        return {
            message: 'Contributions retrieved successfully',
            contributions: result.contributions.map(c => ({
                id: c.id,
                frequency: c.frequency,
                amount: c.amount,
                currency: c.currency,
                startDate: c.startDate,
                endDate: c.endDate,
                status: c.status,
                autoDebit: c.autoDebit,
                nextPaymentDate: c.nextPaymentDate,
                totalPaid: c.totalPaid,
                groupId: c.groupId,
                createdAt: c.createdAt,
            })),
            pagination: {
                total: result.total,
                page: result.page,
                limit: result.limit,
                hasNext: result.hasNext,
                hasPrev: result.hasPrev,
            },
        };
    }
    async getContribution(id) {
        const contribution = await this.contributionsService.findById(id);
        return {
            message: 'Contribution retrieved successfully',
            contribution: {
                id: contribution.id,
                userId: contribution.userId,
                groupId: contribution.groupId,
                frequency: contribution.frequency,
                amount: contribution.amount,
                currency: contribution.currency,
                startDate: contribution.startDate,
                endDate: contribution.endDate,
                status: contribution.status,
                autoDebit: contribution.autoDebit,
                nextPaymentDate: contribution.nextPaymentDate,
                totalPaid: contribution.totalPaid,
                createdAt: contribution.createdAt,
                updatedAt: contribution.updatedAt,
            },
        };
    }
    async updateContribution(id, updateDto) {
        const contribution = await this.contributionsService.updateContribution(id, updateDto);
        return {
            message: 'Contribution updated successfully',
            contribution: {
                id: contribution.id,
                amount: contribution.amount,
                endDate: contribution.endDate,
                autoDebit: contribution.autoDebit,
                updatedAt: contribution.updatedAt,
            },
        };
    }
    async pauseContribution(id) {
        const contribution = await this.contributionsService.pauseContribution(id);
        return {
            message: 'Contribution paused successfully',
            contribution: {
                id: contribution.id,
                status: contribution.status,
                updatedAt: contribution.updatedAt,
            },
        };
    }
    async resumeContribution(id) {
        const contribution = await this.contributionsService.resumeContribution(id);
        return {
            message: 'Contribution resumed successfully',
            contribution: {
                id: contribution.id,
                status: contribution.status,
                updatedAt: contribution.updatedAt,
            },
        };
    }
    async cancelContribution(id) {
        const contribution = await this.contributionsService.cancelContribution(id);
        return {
            message: 'Contribution cancelled successfully',
            contribution: {
                id: contribution.id,
                status: contribution.status,
                updatedAt: contribution.updatedAt,
            },
        };
    }
    async getPaymentHistory(id) {
        const payments = await this.contributionsService.getPaymentHistory(id);
        return {
            message: 'Payment history retrieved successfully',
            payments: payments.map(p => ({
                id: p.id,
                amount: p.amount,
                dueDate: p.dueDate,
                paidDate: p.paidDate,
                status: p.status,
                transactionId: p.transactionId,
                reminderSent: p.reminderSent,
                createdAt: p.createdAt,
            })),
        };
    }
    async makePayment(user, id, paymentDto) {
        const payment = await this.contributionsService.recordPayment(user.id, id, paymentDto);
        return {
            message: 'Payment recorded successfully',
            payment: {
                id: payment.id,
                amount: payment.amount,
                paidDate: payment.paidDate,
                status: payment.status,
                transactionId: payment.transactionId,
            },
        };
    }
    async getPayoutHistory(id) {
        const payouts = await this.contributionsService.getPayoutHistory(id);
        return {
            message: 'Payout history retrieved successfully',
            payouts: payouts.map(p => ({
                id: p.id,
                amount: p.amount,
                payoutDate: p.payoutDate,
                status: p.status,
                recipientUserId: p.recipientUserId,
                transactionId: p.transactionId,
                processedAt: p.processedAt,
                createdAt: p.createdAt,
            })),
        };
    }
    async processPayout(user, payoutDto) {
        const payout = await this.contributionsService.processPayout(user.id, payoutDto);
        return {
            message: 'Payout processed successfully',
            payout: {
                id: payout.id,
                amount: payout.amount,
                status: payout.status,
                recipientUserId: payout.recipientUserId,
                processedAt: payout.processedAt,
            },
        };
    }
};
exports.ContributionsController = ContributionsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new contribution' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Contribution created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input data' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User,
        create_contribution_dto_1.CreateContributionDto]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "createContribution", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all user contributions' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contributions retrieved successfully' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User,
        contribution_query_dto_1.ContributionQueryDto]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "getUserContributions", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(contribution_ownership_guard_1.ContributionOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Contribution ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Get contribution details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contribution retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not contribution owner' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Contribution not found' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "getContribution", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(contribution_ownership_guard_1.ContributionOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Contribution ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Update contribution details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contribution updated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid update data' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not contribution owner' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Contribution not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_contribution_dto_1.UpdateContributionDto]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "updateContribution", null);
__decorate([
    (0, common_1.Post)(':id/pause'),
    (0, common_1.UseGuards)(contribution_ownership_guard_1.ContributionOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Contribution ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Pause an active contribution' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contribution paused successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Cannot pause this contribution' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not contribution owner' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "pauseContribution", null);
__decorate([
    (0, common_1.Post)(':id/resume'),
    (0, common_1.UseGuards)(contribution_ownership_guard_1.ContributionOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Contribution ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Resume a paused contribution' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contribution resumed successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Cannot resume this contribution' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not contribution owner' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "resumeContribution", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(contribution_ownership_guard_1.ContributionOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Contribution ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Cancel a contribution' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contribution cancelled successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Cannot cancel this contribution' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not contribution owner' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "cancelContribution", null);
__decorate([
    (0, common_1.Get)(':id/payments'),
    (0, common_1.UseGuards)(contribution_ownership_guard_1.ContributionOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Contribution ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Get contribution payment history' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment history retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not contribution owner' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "getPaymentHistory", null);
__decorate([
    (0, common_1.Post)(':id/pay'),
    (0, common_1.UseGuards)(contribution_ownership_guard_1.ContributionOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Contribution ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Make a manual payment' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Payment recorded successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid payment data or insufficient balance' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not contribution owner' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User, String, make_payment_dto_1.MakePaymentDto]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "makePayment", null);
__decorate([
    (0, common_1.Get)(':id/payouts'),
    (0, common_1.UseGuards)(contribution_ownership_guard_1.ContributionOwnershipGuard),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Contribution ID' }),
    (0, swagger_1.ApiOperation)({ summary: 'Get contribution payout history' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payout history retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden - not contribution owner' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "getPayoutHistory", null);
__decorate([
    (0, common_1.Post)('payout'),
    (0, swagger_1.ApiOperation)({ summary: 'Process a group payout (Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Payout processed successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Insufficient funds or invalid data' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User,
        create_payout_dto_1.CreatePayoutDto]),
    __metadata("design:returntype", Promise)
], ContributionsController.prototype, "processPayout", null);
exports.ContributionsController = ContributionsController = __decorate([
    (0, swagger_1.ApiTags)('Contributions'),
    (0, common_1.Controller)('contributions'),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [contributions_service_1.ContributionsService])
], ContributionsController);
//# sourceMappingURL=contributions.controller.js.map