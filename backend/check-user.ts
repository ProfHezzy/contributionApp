import { DataSource } from 'typeorm';
import { User } from './src/database/entities/user.entity';
import * as dotenv from 'dotenv';
import { join } from 'path';

dotenv.config({ path: join(__dirname, '../.env') });

const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    username: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    database: process.env.POSTGRES_DB || 'contribution_db',
    entities: [User],
    synchronize: false,
    logging: false,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

AppDataSource.initialize()
    .then(async () => {
        console.log('Checking users...');
        const users = await AppDataSource.getRepository(User).find();
        if (users.length === 0) {
            console.log('No users found in database.');
        } else {
            console.log(`Found ${users.length} user(s):`);
            users.forEach(u => console.log(`- ${u.email} (ID: ${u.id})`));
        }
        await AppDataSource.destroy();
    })
    .catch((error) => console.log('Error: ', error));
