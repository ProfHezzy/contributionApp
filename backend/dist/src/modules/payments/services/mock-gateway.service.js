"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockPaymentGateway = void 0;
const common_1 = require("@nestjs/common");
const payment_gateway_service_1 = require("./payment-gateway.service");
let MockPaymentGateway = class MockPaymentGateway extends payment_gateway_service_1.PaymentGateway {
    async initializePayment(amount, email, metadata) {
        const reference = `MOCK-REF-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        return {
            authorizationUrl: `http://localhost:3000/mock-checkout?amount=${amount}&ref=${reference}`,
            accessCode: `MOCK-ACCESS-${Date.now()}`,
            reference,
        };
    }
    async verifyTransaction(reference) {
        return {
            status: payment_gateway_service_1.PaymentStatus.SUCCESS,
            reference,
            amount: 5000,
            currency: 'NGN',
            gatewayResponse: 'Successful',
        };
    }
};
exports.MockPaymentGateway = MockPaymentGateway;
exports.MockPaymentGateway = MockPaymentGateway = __decorate([
    (0, common_1.Injectable)()
], MockPaymentGateway);
//# sourceMappingURL=mock-gateway.service.js.map