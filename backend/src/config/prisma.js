import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';

const adapter = new PrismaMariaDb({
    host: process.env.DB_HOST || 'gateway01.ap-northeast-1.prod.aws.tidbcloud.com',
    port: parseInt(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER || 'f1hDdmtSAm1FvZz.root',
    password: process.env.DB_PASSWORD || 'gCZWwa6mqSQSqAaO',
    database: process.env.DB_NAME || 'techstore',
    connectionLimit: 5,
    connectTimeout: 10000,
    ssl: {
        rejectUnauthorized: false
    }
});

export const prisma = new PrismaClient({ adapter });