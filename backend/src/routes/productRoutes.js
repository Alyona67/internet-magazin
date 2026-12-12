import express from 'express';
import { getProducts, clearProductsCache } from '../controllers/productController.js';

const router = express.Router();

router.get('/', getProducts);
router.post('/clear-cache', clearProductsCache); 

export default router;