import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

export const getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const search = req.query.search || '';
        const minPrice = parseFloat(req.query.min_price) || 0;
        const maxPrice = parseFloat(req.query.max_price) || 1000000;
        const minRating = parseFloat(req.query.min_rating) || 0;
        const sortBy = req.query.sort_by || 'createdAt'; 
        const order = req.query.order || 'desc'; 

        const skip = (page - 1) * limit;

        const where = {
            price: { gte: minPrice, lte: maxPrice },
            rating: { gte: minRating },
        };

        if (search) {
            where.OR = [
                { title: { contains: search } },
                { description: { contains: search } },
            ];
        }

        const [totalItems, items] = await prisma.$transaction([
            prisma.product.count({ where }),
            prisma.product.findMany({
                where,
                skip: skip,
                take: limit,
                orderBy: {
                    [sortBy]: order, 
                },
                include: {
                    category: true, 
                },
            }),
        ]);

        const formattedItems = items.map(item => ({
            id: item.id,
            title: item.title,
            description: item.description,
            price: item.price,
            oldPrice: item.oldPrice,
            rating: item.rating,
            reviews: `Based on ${item.reviewsCount} reviews`,
            images: JSON.parse(item.images),
            image: JSON.parse(item.images)[0], 
            categories: item.category.slug, 
            keyHighlights: JSON.parse(item.keyHighlights),
            specifications: JSON.parse(item.specifications),
            stockQuantity: item.stockQuantity
        }));

        res.json({
            items: formattedItems,
            meta: {
                total_items: totalItems,
                total_pages: Math.ceil(totalItems / limit),
                current_page: page,
                limit: limit,
            },
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении товаров' });
    }
};