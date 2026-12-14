import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';
import bcrypt from 'bcryptjs';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

async function main() {
    const adminHash = await bcrypt.hash('admin123', 10);
    
    await prisma.user.upsert({
        where: { email: 'admin@techstore.com' },
        update: { role: 'admin' },
        create: {
            email: 'admin@techstore.com',
            passwordHash: adminHash,
            role: 'admin',
        },
    });
    
    console.log('Админ создан: admin@techstore.com / admin123');
    await prisma.$disconnect();
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});