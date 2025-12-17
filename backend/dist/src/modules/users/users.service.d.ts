import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Profile } from '../../database/entities/profile.entity';
export declare class UsersService {
    private readonly userRepository;
    private readonly profileRepository;
    constructor(userRepository: Repository<User>, profileRepository: Repository<Profile>);
    create(userData: Partial<User>, profileData?: Partial<Profile>): Promise<User>;
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findByPhone(phone: string): Promise<User | null>;
    findByEmailOrPhone(emailOrPhone: string): Promise<User | null>;
    update(id: string, updateData: Partial<User>): Promise<User | null>;
    verifyEmail(id: string): Promise<User | null>;
    verifyPhone(id: string): Promise<User | null>;
    updateLastLogin(id: string): Promise<void>;
}
