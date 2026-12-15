import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import 'dotenv/config';

const adapter = new PrismaMariaDb({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});
const prisma = new PrismaClient({ adapter });

export const getCart = async (req, res) => {
    try {
        const userId = req.user.id;
        let cart = await prisma.cartItem.findMany({
            where: { userId },
            include: { 
                product: {
                    include: { category: true } 
                }
            },
        });

        let total = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

        res.json({ items: cart, total });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении корзины' });
    }
};

export const addToCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId, quantity = 1 } = req.body;

        const product = await prisma.product.findUnique({ where: { id: productId } });
        if (!product) return res.status(404).json({ error: 'Товар не найден' });

        const existingItem = await prisma.cartItem.findFirst({
            where: { userId, productId },
        });

        if (existingItem) {
            await prisma.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: existingItem.quantity + quantity },
            });
        } else {
            await prisma.cartItem.create({
                data: { userId, productId, quantity },
            });
        }

        res.status(201).json({ message: 'Товар добавлен в корзину' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при добавлении в корзину' });
    }
};


export const updateQuantity = async (req, res) => {
    try {
        const userId = req.user.id;
        const cartItemId = parseInt(req.params.id);
        const { quantity } = req.body;

        const cartItem = await prisma.cartItem.findUnique({ where: { id: cartItemId } });
        if (!cartItem || cartItem.userId !== userId) {
            return res.status(403).json({ error: 'Нет доступа к этому элементу корзины' });
        }

        if (quantity < 1) {
            return res.status(400).json({ error: 'Количество не может быть меньше 1' });
        }

        await prisma.cartItem.update({
            where: { id: cartItemId },
            data: { quantity },
        });

        res.json({ message: 'Количество обновлено' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при обновлении количества' });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const cartItemId = parseInt(req.params.id);

        const cartItem = await prisma.cartItem.findUnique({ where: { id: cartItemId } });
        if (!cartItem || cartItem.userId !== userId) {
            return res.status(403).json({ error: 'Нет доступа к этому элементу корзины' });
        }

        await prisma.cartItem.delete({ where: { id: cartItemId } });

        res.json({ message: 'Товар удален из корзины' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при удалении из корзины' });
    }
};

export const applyPromo = async (req, res) => {
    try {
        const userId = req.user.id;
        const { code } = req.body;

        const promo = await prisma.promoCode.findUnique({ where: { code } });
        if (!promo || !promo.isActive) {
            return res.status(400).json({ error: 'Неверный или неактивный промокод' });
        }

        const cart = await prisma.cartItem.findMany({
            where: { userId },
            include: { product: true },
        });

        const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

        const discountPercent = promo.discountPercentage;
        const discountAmount = subtotal * (discountPercent / 100);
        const total = subtotal - discountAmount;

        res.json({
            message: `Промокод ${code} применен`,
            subtotal: subtotal.toFixed(2),
            discount: discountAmount.toFixed(2),
            total: total.toFixed(2),
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при применении промокода' });
    }
};