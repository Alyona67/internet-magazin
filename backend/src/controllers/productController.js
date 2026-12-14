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
        const cacheKey = `products:${page}:${limit}:${search}:${min_price}:${max_price}:${min_rating}:${sort_by}:${order}:${req.query.category || ''}:${req.query.on_sale || ''}`;

        const cachedData = await getCache(cacheKey);
        if (cachedData) {
            console.log('Отдаем данные из кэша:', cacheKey);
            return res.json(cachedData); 
        }

        console.log('Данных нет в кэше, идем в БД');
        const skip = (parseInt(page) - 1) * parseInt(limit);
                const category = req.query.category;
        const onSale = req.query.on_sale;
        
        const where = {
            price: { gte: parseFloat(min_price), lte: parseFloat(max_price) },
            rating: { gte: parseFloat(min_rating) },
        };

        if (category) {
            where.category = { slug: category };
        }

        if (onSale === 'true') {
            where.oldPrice = { not: null };
        }

        if (search) {
            where.OR = [
                { title: { contains: search } },
                { description: { contains: search } },
            ];
        }


        const totalItems = await prisma.product.count({ where });
        
        const items = await prisma.product.findMany({
            where,
            skip: skip,
            take: parseInt(limit),
            orderBy: { [sort_by]: order },
            include: { category: true },
        });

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

export const getProductById = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        
        const item = await prisma.product.findUnique({
            where: { id: productId },
            include: { category: true }
        });

        if (!item) {
            return res.status(404).json({ error: 'Товар не найден' });
        }

        const formattedItem = {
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
        };

        res.json(formattedItem);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении товара' });
    }
};