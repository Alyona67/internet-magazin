import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

export const getCategories = async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            include: {
                _count: {
                    select: { products: true }
                }
            }
        });

        const formattedCategories = categories.map(cat => ({
            id: cat.id, 
            slug: cat.slug,
            name: cat.name,
            image: cat.image,
            productCount: cat._count.products
        }));

        res.json(formattedCategories);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении категорий' });
    }
};