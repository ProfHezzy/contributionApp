"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('database', () => {
    const dbType = process.env.DATABASE_TYPE || 'postgres';
    const baseConfig = {
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
        synchronize: process.env.NODE_ENV === 'development',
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
            };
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
            };
        case 'mongodb':
            return {
                ...baseConfig,
                type: 'mongodb',
                url: process.env.MONGO_URI || 'mongodb://localhost:27017/contribution_db',
            };
        default:
            return {
                ...baseConfig,
                type: 'postgres',
                host: process.env.POSTGRES_HOST || 'localhost',
                port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
                username: process.env.POSTGRES_USER || 'postgres',
                password: process.env.POSTGRES_PASSWORD || 'postgres',
                database: process.env.POSTGRES_DB || 'contribution_db',
                ssl: false,
            };
    }
});
//# sourceMappingURL=database.config.js.map