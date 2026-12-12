import express from 'express';
import { getProducts, getProductById, clearProductsCache } from '../controllers/productController.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/clear-cache', clearProductsCache); 

export default router;