"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockEmailService = exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
let EmailService = class EmailService {
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = __decorate([
    (0, common_1.Injectable)()
], EmailService);
let MockEmailService = class MockEmailService extends EmailService {
    async sendEmail(options) {
        console.log('---------------------------------------------------');
        console.log(`[MockEmailService] Sending email to: ${options.to}`);
        console.log(`Subject: ${options.subject}`);
        console.log(`Template: ${options.template}`);
        console.log('Context:', JSON.stringify(options.context, null, 2));
        console.log('---------------------------------------------------');
    }
};
exports.MockEmailService = MockEmailService;
exports.MockEmailService = MockEmailService = __decorate([
    (0, common_1.Injectable)()
], MockEmailService);
//# sourceMappingURL=email.service.js.map