
import 'reflect-metadata';
import { DataSource } from 'typeorm';

const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'postgres',
    database: 'contribution_db',
    synchronize: true, // Try to sync schema to really test entities
    logging: true,
    entities: [__dirname + '/src/database/entities/*.entity.ts'],
    subscribers: [],
    migrations: [],
});

AppDataSource.initialize()
    .then(() => {
        console.log("Data Source has been initialized!");
        return AppDataSource.destroy();
    })
    .catch((err) => {
        console.error("Error during Data Source initialization", err);
    });
