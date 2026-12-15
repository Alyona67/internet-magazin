import express from 'express';
import {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    clearProductsCache,
} from '../controllers/productController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';

const router = express.Router();

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Получить список товаров
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *         description: Номер страницы
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *         description: Количество товаров на странице
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Поиск по названию или описанию
 *       - in: query
 *         name: min_price
 *         schema: { type: number }
 *       - in: query
 *         name: max_price
 *         schema: { type: number }
 *       - in: query
 *         name: min_rating
 *         schema: { type: number }
 *       - in: query
 *         name: sort_by
 *         schema: { type: string, enum: [price, title, createdAt] }
 *       - in: query
 *         name: order
 *         schema: { type: string, enum: [asc, desc] }
 *     responses:
 *       200:
 *         description: Список товаров с метаданными пагинации
 */
router.get('/', getProducts);

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Получить товар по ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Данные товара
 *       404:
 *         description: Товар не найден
 */
router.get('/:id', getProductById);

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Создать товар (только админ)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               stockQuantity: { type: integer }
 *               categoryId: { type: integer }
 *               images:
 *                 type: array
 *                 items: { type: string }
 *     responses:
 *       201:
 *         description: Товар создан
 *       403:
 *         description: Недостаточно прав
 */
router.post('/', authenticateToken, requireRole('admin'), createProduct);

/**
 * @swagger
 * /products/{id}:
 *   patch:
 *     summary: Обновить товар (только админ)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Товар обновлен
 */
router.patch('/:id', authenticateToken, requireRole('admin'), updateProduct);

/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Удалить товар (soft-delete, только админ)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Товар удален
 */
router.delete('/:id', authenticateToken, requireRole('admin'), deleteProduct);

/**
 * @swagger
 * /products/clear-cache:
 *   post:
 *     summary: Очистить кэш каталога
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Кэш очищен
 */
router.post('/clear-cache', clearProductsCache);

export default router;