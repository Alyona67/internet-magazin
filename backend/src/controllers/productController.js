import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';
import { getCache, setCache, flushCache } from '../config/cache.js'; 

const adapter = new PrismaMariaDb({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});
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
            deletedAt: null,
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
            where: { id: productId, deletedAt: null },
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

export const createProduct = async (req, res) => {
    try {
        const { title, description, price, oldPrice, rating, reviewsCount, images, stockQuantity, keyHighlights, specifications, categoryId } = req.body;

        const product = await prisma.product.create({
            data: {
                title,
                description,
                price,
                oldPrice: oldPrice || null,
                rating: rating || 0,
                reviewsCount: reviewsCount || 0,
                images: JSON.stringify(images || []),
                stockQuantity: stockQuantity || 0,
                keyHighlights: JSON.stringify(keyHighlights || {}),
                specifications: JSON.stringify(specifications || {}),
                categoryId,
            },
        });

        await flushCache();

        res.status(201).json({ message: 'Товар создан', product });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при создании товара' });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const data = req.body;

        const updateData = {};
        if (data.title !== undefined) updateData.title = data.title;
        if (data.description !== undefined) updateData.description = data.description;
        if (data.price !== undefined) updateData.price = data.price;
        if (data.oldPrice !== undefined) updateData.oldPrice = data.oldPrice;
        if (data.rating !== undefined) updateData.rating = data.rating;
        if (data.reviewsCount !== undefined) updateData.reviewsCount = data.reviewsCount;
        if (data.stockQuantity !== undefined) updateData.stockQuantity = data.stockQuantity;
        if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;
        if (data.images !== undefined) updateData.images = JSON.stringify(data.images);
        if (data.keyHighlights !== undefined) updateData.keyHighlights = JSON.stringify(data.keyHighlights);
        if (data.specifications !== undefined) updateData.specifications = JSON.stringify(data.specifications);

        const product = await prisma.product.update({
            where: { id: productId },
            data: updateData,
        });

        await flushCache();

        res.json({ message: 'Товар обновлен', product });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при обновлении товара' });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);

        await prisma.product.update({
            where: { id: productId },
            data: { deletedAt: new Date() },
        });

        await flushCache();

        res.json({ message: 'Товар удален' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при удалении товара' });
    }
};