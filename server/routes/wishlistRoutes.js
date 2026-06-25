import express from 'express';
import { getWishlist, toggleWishlist, moveToCart } from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', getWishlist);
router.post('/:productId', toggleWishlist);
router.post('/:productId/move-to-cart', moveToCart);

export default router;
