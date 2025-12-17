"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'postgres',
    database: 'contribution_db',
    synchronize: true,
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
//# sourceMappingURL=test-typeorm.js.map