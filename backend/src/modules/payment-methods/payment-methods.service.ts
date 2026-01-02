import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentMethod } from '../../database/entities/payment-method.entity';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class PaymentMethodsService {
    constructor(
        @InjectRepository(PaymentMethod)
        private readonly paymentMethodRepository: Repository<PaymentMethod>,
    ) { }

    async create(user: User, createDto: CreatePaymentMethodDto): Promise<PaymentMethod> {
        // If this is set as default, unset other defaults for this user
        if (createDto.isDefault) {
            await this.paymentMethodRepository.update(
                { userId: user.id, isDefault: true },
                { isDefault: false }
            );
        }

        const paymentMethod = this.paymentMethodRepository.create({
            ...createDto,
            userId: user.id,
            // In a real app, we'd process expiryDate if provided
            expiryDate: createDto.expiryDate ? new Date(createDto.expiryDate) : undefined,
            lastFour: createDto.type === 'bank_account'
                ? createDto.details?.accountNumber?.slice(-4)
                : createDto.lastFour
        });

        return this.paymentMethodRepository.save(paymentMethod);
    }

    async findAll(userId: string): Promise<PaymentMethod[]> {
        return this.paymentMethodRepository.find({
            where: { userId },
            order: { isDefault: 'DESC', createdAt: 'DESC' },
        });
    }

    async findOne(id: string, userId: string): Promise<PaymentMethod> {
        const method = await this.paymentMethodRepository.findOne({
            where: { id, userId },
        });

        if (!method) {
            throw new NotFoundException('Payment method not found');
        }

        return method;
    }

    async remove(id: string, userId: string): Promise<void> {
        const result = await this.paymentMethodRepository.delete({ id, userId });
        if (result.affected === 0) {
            throw new NotFoundException('Payment method not found');
        }
    }

    async setDefault(id: string, userId: string): Promise<PaymentMethod> {
        // Unset current default
        await this.paymentMethodRepository.update(
            { userId, isDefault: true },
            { isDefault: false }
        );

        // Set new default
        const method = await this.findOne(id, userId);
        method.isDefault = true;
        return this.paymentMethodRepository.save(method);
    }
}
