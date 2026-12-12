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

router.get('/', getCart);
router.post('/items', addToCart);
router.patch('/items/:id', updateQuantity);
router.delete('/items/:id', removeFromCart);
router.post('/apply-promo', applyPromo);

export default router;