import express from 'express';
import {
    getCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    applyPromo
} from '../controllers/cartController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Получить корзину текущего пользователя
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Корзина с товарами и общей суммой
 */
router.get('/', getCart);

/**
 * @swagger
 * /cart/items:
 *   post:
 *     summary: Добавить товар в корзину
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId, quantity]
 *             properties:
 *               productId: { type: integer }
 *               quantity: { type: integer }
 *     responses:
 *       201:
 *         description: Товар добавлен
 */
router.post('/items', addToCart);

/**
 * @swagger
 * /cart/items/{id}:
 *   patch:
 *     summary: Изменить количество товара в корзине
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quantity: { type: integer }
 *     responses:
 *       200:
 *         description: Количество обновлено
 */
router.patch('/items/:id', updateQuantity);

/**
 * @swagger
 * /cart/items/{id}:
 *   delete:
 *     summary: Удалить товар из корзины
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Товар удален из корзины
 */
router.delete('/items/:id', removeFromCart);

/**
 * @swagger
 * /cart/apply-promo:
 *   post:
 *     summary: Применить промокод
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               code: { type: string }
 *     responses:
 *       200:
 *         description: Промокод применен, возвращен расчет скидки
 *       400:
 *         description: Неверный промокод
 */
router.post('/apply-promo', applyPromo);

export default router;