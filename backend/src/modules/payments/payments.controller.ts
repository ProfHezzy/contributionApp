import { Controller, Post, Get, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { InitializePaymentDto } from './dto/initialize-payment.dto';
import { WebhookDto } from './dto/webhook.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Payments')
@Controller('payments')
@ApiBearerAuth()
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post('deposit')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Initialize a deposit' })
    @ApiResponse({ status: 201, description: 'Payment initialized' })
    async initializeDeposit(@CurrentUser() user: User, @Body() initializeDto: InitializePaymentDto) {
        return this.paymentsService.initializeDeposit(user, initializeDto);
    }

    @Get('verify/:reference')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Verify a transaction' })
    @ApiResponse({ status: 200, description: 'Transaction verification status' })
    async verifyTransaction(@Param('reference') reference: string, @CurrentUser() user: User) {
        return this.paymentsService.verifyTransaction(reference, user);
    }

    @Post('webhook')
    @Public() // Webhooks are public endpoints (but should be signature verified in real app)
    @ApiOperation({ summary: 'Payment Gateway Webhook' })
    @ApiResponse({ status: 200, description: 'Webhook processed' })
    async handleWebhook(@Body() webhookDto: WebhookDto) {
        await this.paymentsService.handleWebhook(webhookDto.event, webhookDto.data);
        return { status: 'received' };
    }
}
