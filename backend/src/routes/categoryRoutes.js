import express from 'express';
import { getCategories } from '../controllers/categoryController.js';

const router = express.Router();

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Получить список категорий с количеством товаров
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Список категорий
 */
router.get('/', getCategories);

export default router;