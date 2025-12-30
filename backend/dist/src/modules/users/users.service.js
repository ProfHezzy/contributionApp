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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../database/entities/user.entity");
const profile_entity_1 = require("../../database/entities/profile.entity");
let UsersService = class UsersService {
    userRepository;
    profileRepository;
    constructor(userRepository, profileRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }
    async create(userData, profileData) {
        const user = this.userRepository.create(userData);
        const savedUser = await this.userRepository.save(user);
        if (profileData) {
            const profile = this.profileRepository.create({
                ...profileData,
                userId: savedUser.id,
            });
            await this.profileRepository.save(profile);
        }
        return savedUser;
    }
    async findById(id) {
        return this.userRepository.findOne({ where: { id } });
    }
    async findByEmail(email) {
        return this.userRepository.findOne({ where: { email } });
    }
    async findByPhone(phone) {
        return this.userRepository.findOne({ where: { phone } });
    }
    async findByEmailOrPhone(emailOrPhone) {
        if (emailOrPhone.includes('@')) {
            return this.findByEmail(emailOrPhone);
        }
        return this.findByPhone(emailOrPhone);
    }
    async update(id, updateData) {
        const { firstName, lastName, ...directUserData } = updateData;
        if (Object.keys(directUserData).length > 0) {
            await this.userRepository.update(id, directUserData);
        }
        if (firstName !== undefined || lastName !== undefined) {
            const profileUpdate = {};
            if (firstName !== undefined)
                profileUpdate.firstName = firstName;
            if (lastName !== undefined)
                profileUpdate.lastName = lastName;
            await this.profileRepository.update({ userId: id }, profileUpdate);
        }
        return this.findById(id);
    }
    async verifyEmail(id) {
        await this.userRepository.update(id, {
            emailVerified: true,
            emailVerificationToken: undefined,
            emailVerificationExpiry: undefined,
        });
        return this.findById(id);
    }
    async verifyPhone(id) {
        await this.userRepository.update(id, {
            phoneVerified: true,
            phoneVerificationCode: undefined,
            phoneVerificationExpiry: undefined,
        });
        return this.findById(id);
    }
    async updateLastLogin(id) {
        await this.userRepository.update(id, {
            lastLogin: new Date(),
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(profile_entity_1.Profile)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map