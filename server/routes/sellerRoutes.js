import express from 'express';
import {
  getSellerDashboard, getSellerOrders, getSellerProducts,
  updateOrderStatus, updateSellerProfile, getSellerProfile,
} from '../controllers/sellerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, authorize('seller', 'admin'));

router.get('/dashboard', getSellerDashboard);
router.get('/orders', getSellerOrders);
router.get('/products', getSellerProducts);
router.get('/profile', getSellerProfile);
router.put('/profile', updateSellerProfile);
router.put('/orders/:id/status', updateOrderStatus);

export default router;
