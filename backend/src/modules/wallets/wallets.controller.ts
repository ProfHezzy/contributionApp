import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { WalletsService } from './wallets.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { WalletOwnershipGuard } from './guards/wallet-ownership.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';

@ApiTags('Wallets')
@Controller('wallets')
@ApiBearerAuth()
export class WalletsController {
    constructor(private readonly walletsService: WalletsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new wallet' })
    @ApiResponse({ status: 201, description: 'Wallet created successfully' })
    @ApiResponse({ status: 409, description: 'Wallet already exists for this currency' })
    async createWallet(
        @CurrentUser() user: User,
        @Body() createWalletDto: CreateWalletDto,
    ) {
        const wallet = await this.walletsService.createWallet(user.id, createWalletDto);
        return {
            message: 'Wallet created successfully',
            wallet: {
                id: wallet.id,
                currency: wallet.currency,
                balance: wallet.balance,
                isActive: wallet.isActive,
                createdAt: wallet.createdAt,
            },
        };
    }

    @Get()
    @ApiOperation({ summary: 'Get all user wallets' })
    @ApiResponse({ status: 200, description: 'Wallets retrieved successfully' })
    async getUserWallets(@CurrentUser() user: User) {
        const wallets = await this.walletsService.findUserWallets(user.id);
        return {
            message: 'Wallets retrieved successfully',
            wallets: wallets.map(wallet => ({
                id: wallet.id,
                currency: wallet.currency,
                balance: wallet.balance,
                isActive: wallet.isActive,
                createdAt: wallet.createdAt,
            })),
        };
    }

    @Get(':id')
    @UseGuards(WalletOwnershipGuard)
    @ApiParam({ name: 'id', description: 'Wallet ID' })
    @ApiOperation({ summary: 'Get wallet details' })
    @ApiResponse({ status: 200, description: 'Wallet details retrieved' })
    @ApiResponse({ status: 403, description: 'Forbidden - not wallet owner' })
    @ApiResponse({ status: 404, description: 'Wallet not found' })
    async getWallet(@Param('id') id: string) {
        const wallet = await this.walletsService.findWalletById(id);
        return {
            message: 'Wallet retrieved successfully',
            wallet: {
                id: wallet.id,
                userId: wallet.userId,
                currency: wallet.currency,
                balance: wallet.balance,
                isActive: wallet.isActive,
                createdAt: wallet.createdAt,
                updatedAt: wallet.updatedAt,
            },
        };
    }

    @Get(':id/balance')
    @UseGuards(WalletOwnershipGuard)
    @ApiParam({ name: 'id', description: 'Wallet ID' })
    @ApiOperation({ summary: 'Get wallet balance details' })
    @ApiResponse({ status: 200, description: 'Balance retrieved successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - not wallet owner' })
    @ApiResponse({ status: 404, description: 'Wallet not found' })
    async getWalletBalance(@Param('id') id: string) {
        const balanceInfo = await this.walletsService.getWalletBalance(id);
        return {
            message: 'Balance retrieved successfully',
            currency: balanceInfo.wallet.currency,
            totalBalance: balanceInfo.totalBalance,
            availableBalance: balanceInfo.balanceDetails?.availableBalance || balanceInfo.wallet.balance,
            lockedBalance: balanceInfo.balanceDetails?.lockedBalance || 0,
        };
    }

    @Get(':id/transactions')
    @UseGuards(WalletOwnershipGuard)
    @ApiParam({ name: 'id', description: 'Wallet ID' })
    @ApiOperation({ summary: 'Get wallet transactions' })
    @ApiResponse({ status: 200, description: 'Transactions retrieved successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - not wallet owner' })
    @ApiResponse({ status: 404, description: 'Wallet not found' })
    async getTransactions(
        @Param('id') id: string,
        @Query() query: TransactionQueryDto,
    ) {
        const result = await this.walletsService.getTransactions(id, query);
        return {
            message: 'Transactions retrieved successfully',
            transactions: result.transactions.map(tx => ({
                id: tx.id,
                type: tx.type,
                amount: tx.amount,
                currency: tx.currency,
                status: tx.status,
                reference: tx.reference,
                description: tx.description,
                createdAt: tx.createdAt,
                metadata: tx.metadata,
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

    @Post('transfer')
    @ApiOperation({ summary: 'Transfer funds between wallets' })
    @ApiResponse({ status: 201, description: 'Transfer completed successfully' })
    @ApiResponse({ status: 400, description: 'Bad request - validation error or insufficient funds' })
    @ApiResponse({ status: 404, description: 'Wallet not found' })
    async transfer(
        @CurrentUser() user: User,
        @Body() transferDto: TransferDto,
    ) {
        const result = await this.walletsService.transfer(user.id, transferDto);
        return {
            message: 'Transfer completed successfully',
            transfer: {
                amount: transferDto.amount,
                fromWalletId: transferDto.fromWalletId,
                toWalletId: transferDto.toWalletId,
                sourceTransactionId: result.sourceTransaction.id,
                destinationTransactionId: result.destinationTransaction.id,
                reference: result.sourceTransaction.reference.replace('-OUT', ''),
                status: result.sourceTransaction.status,
            },
        };
    }
}
