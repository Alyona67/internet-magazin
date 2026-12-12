import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';
import { getCache, setCache, flushCache } from '../config/cache.js'; 

const adapter = new PrismaMariaDb(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

export const getProducts = async (req, res) => {
    try {
        const { page = 1, limit = 12, search = '', min_price = 0, max_price = 1000000, min_rating = 0, sort_by = 'createdAt', order = 'desc' } = req.query;
        const cacheKey = `products:${page}:${limit}:${search}:${min_price}:${max_price}:${min_rating}:${sort_by}:${order}`;

        const cachedData = await getCache(cacheKey);
        if (cachedData) {
            console.log('Отдаем данные из кэша:', cacheKey);
            return res.json(cachedData); 
        }

        // 3. Если данных нет — идем в базу данных
        console.log('Данных нет в кэше, идем в БД');
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const where = {
            price: { gte: parseFloat(min_price), lte: parseFloat(max_price) },
            rating: { gte: parseFloat(min_rating) },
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
                take: parseInt(limit),
                orderBy: { [sort_by]: order },
                include: { category: true },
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

        const responseData = {
            items: formattedItems,
            meta: {
                total_items: totalItems,
                total_pages: Math.ceil(totalItems / parseInt(limit)),
                current_page: parseInt(page),
                limit: parseInt(limit),
            },
        };

        await setCache(cacheKey, responseData, 60);
        
        res.json(responseData);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении товаров' });
    }
};

export const clearProductsCache = async (req, res) => {
    try {
        await flushCache();
        res.json({ message: 'Кэш каталога успешно очищен' });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при очистке кэша' });
    }
};