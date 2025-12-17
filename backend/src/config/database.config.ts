import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs('database', (): TypeOrmModuleOptions => {
    const dbType = process.env.DATABASE_TYPE || 'postgres';

    const baseConfig: Partial<TypeOrmModuleOptions> = {
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
        synchronize: process.env.NODE_ENV === 'development', // Auto-sync in dev only
        logging: process.env.NODE_ENV === 'development',
    };

    console.log('DB CONFIG DEBUG:', {
        dbType,
        host: process.env.POSTGRES_HOST,
        user: process.env.POSTGRES_USER,
        db: process.env.POSTGRES_DB
    });

    switch (dbType) {
        case 'sqlite':
            return {
                ...baseConfig,
                type: 'sqlite',
                database: 'data/contribution.db',
            } as TypeOrmModuleOptions;

        case 'postgres':
            return {
                ...baseConfig,
                type: 'postgres',
                host: process.env.POSTGRES_HOST || 'localhost',
                port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
                username: process.env.POSTGRES_USER || 'postgres',
                password: process.env.POSTGRES_PASSWORD || 'postgres',
                database: process.env.POSTGRES_DB || 'contribution_db',
                ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
            } as TypeOrmModuleOptions;

        case 'mongodb':
            return {
                ...baseConfig,
                type: 'mongodb',
                url: process.env.MONGO_URI || 'mongodb://localhost:27017/contribution_db',
            } as TypeOrmModuleOptions;

        default:
            // Default to PostgreSQL if an invalid type is provided
            return {
                ...baseConfig,
                type: 'postgres',
                host: process.env.POSTGRES_HOST || 'localhost',
                port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
                username: process.env.POSTGRES_USER || 'postgres',
                password: process.env.POSTGRES_PASSWORD || 'postgres',
                database: process.env.POSTGRES_DB || 'contribution_db',
                ssl: false,
            } as TypeOrmModuleOptions;
    }
});
