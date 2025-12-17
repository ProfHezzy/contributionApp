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
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const email_service_1 = require("./services/email.service");
const sms_service_1 = require("./services/sms.service");
let NotificationsService = class NotificationsService {
    emailService;
    smsService;
    constructor(emailService, smsService) {
        this.emailService = emailService;
        this.smsService = smsService;
    }
    async sendWelcomeEmail(email, name) {
        await this.emailService.sendEmail({
            to: email,
            subject: 'Welcome to Financial Contribution Platform',
            template: 'welcome',
            context: { name },
        });
    }
    async sendVerificationEmail(email, code) {
        await this.emailService.sendEmail({
            to: email,
            subject: 'Verify your email address',
            template: 'verify-email',
            context: { code },
        });
    }
    async sendVerificationSms(phone, code) {
        await this.smsService.sendSms({
            to: phone,
            message: `Your verification code is: ${code}`,
        });
    }
    async sendPasswordResetEmail(email, token) {
        await this.emailService.sendEmail({
            to: email,
            subject: 'Reset your password',
            template: 'reset-password',
            context: { token },
        });
    }
    async sendGroupInvite(email, groupName, inviterName) {
        await this.emailService.sendEmail({
            to: email,
            subject: `You've been invited to join ${groupName}`,
            template: 'group-invite',
            context: { groupName, inviterName },
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [email_service_1.EmailService,
        sms_service_1.SmsService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map