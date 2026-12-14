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

router.get('/', getProducts);
router.get('/:id', getProductById);

router.post('/', authenticateToken, requireRole('admin'), createProduct);
router.patch('/:id', authenticateToken, requireRole('admin'), updateProduct);
router.delete('/:id', authenticateToken, requireRole('admin'), deleteProduct);

router.post('/clear-cache', clearProductsCache);

export default router;