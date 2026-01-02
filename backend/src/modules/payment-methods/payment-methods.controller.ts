import { Controller, Get, Post, Body, Param, Delete, UseGuards, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentMethodsService } from './payment-methods.service';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Payment Methods')
@Controller('payment-methods')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentMethodsController {
    constructor(private readonly paymentMethodsService: PaymentMethodsService) { }

    @Post()
    @ApiOperation({ summary: 'Add a new payment method' })
    @ApiResponse({ status: 201, description: 'Payment method added' })
    async create(@CurrentUser() user: User, @Body() createDto: CreatePaymentMethodDto) {
        return this.paymentMethodsService.create(user, createDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all user payment methods' })
    @ApiResponse({ status: 200, description: 'List of payment methods' })
    async findAll(@CurrentUser() user: User) {
        return this.paymentMethodsService.findAll(user.id);
    }

    @Patch(':id/default')
    @ApiOperation({ summary: 'Set a payment method as default' })
    @ApiResponse({ status: 200, description: 'Default status updated' })
    async setDefault(@Param('id') id: string, @CurrentUser() user: User) {
        return this.paymentMethodsService.setDefault(id, user.id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remove a payment method' })
    @ApiResponse({ status: 200, description: 'Payment method removed' })
    async remove(@Param('id') id: string, @CurrentUser() user: User) {
        await this.paymentMethodsService.remove(id, user.id);
        return { message: 'Payment method removed successfully' };
    }
}
