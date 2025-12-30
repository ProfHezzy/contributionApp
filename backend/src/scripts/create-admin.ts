import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../database/entities/user.entity';
import { Profile } from '../database/entities/profile.entity';
import { UserRole } from '../database/enums';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../../../.env') });

async function createSuperAdmin() {
    const dataSource = new DataSource({
        type: 'postgres',
        host: process.env.POSTGRES_HOST || 'localhost',
        port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
        username: process.env.POSTGRES_USER || 'postgres',
        password: process.env.POSTGRES_PASSWORD || 'postgres',
        database: process.env.POSTGRES_DB || 'contribution_db',
        entities: [User, Profile],
        synchronize: false,
    });

    try {
        await dataSource.initialize();
        console.log('Database connection initialized');

        const userRepository = dataSource.getRepository(User);
        const profileRepository = dataSource.getRepository(Profile);

        const email = 'admin@contributionapp.com';
        const existingUser = await userRepository.findOne({ where: { email } });

        if (existingUser) {
            console.log('Super admin already exists. Updating role to super_admin...');
            existingUser.role = UserRole.SUPER_ADMIN;
            existingUser.isActive = true;
            existingUser.emailVerified = true;
            await userRepository.save(existingUser);
            console.log('Super admin updated successfully');
        } else {
            console.log('Creating new Super Admin...');
            const password = 'SuperAdmin@2025!';
            const passwordHash = await bcrypt.hash(password, 12);

            const user = userRepository.create({
                email,
                passwordHash,
                role: UserRole.SUPER_ADMIN,
                isActive: true,
                emailVerified: true,
                phoneVerified: true,
            });

            const savedUser = await userRepository.save(user);

            const profile = profileRepository.create({
                firstName: 'Platform',
                lastName: 'Administrator',
                userId: savedUser.id,
            });

            await profileRepository.save(profile);

            console.log('Super Admin created successfully!');
            console.log('Email: admin@contributionapp.com');
            console.log('Password: SuperAdmin@2025!');
        }
    } catch (error) {
        console.error('Error creating super admin:', error);
    } finally {
        await dataSource.destroy();
    }
}

createSuperAdmin();
