import 'reflect-metadata'
import { readFileSync } from 'node:fs'
import { DataSource } from 'typeorm'
import { Tarefa } from './entities/Tarefa.js'
import { Categoria } from './entities/Categoria.js';

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: { ca: readFileSync('ca.pem', 'utf-8') },
    entities: [Tarefa, Categoria],
    migrations: ['src/migrations/*.ts'],
    logging: process.env.DB_LOGGING === 'true',
})