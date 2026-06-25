import express from 'express';
import {
  getAdminDashboard, getAllUsers, updateUser, getAllSellers, approveSeller,
  getAllProducts, getAllOrders, adminUpdateOrderStatus, createCategory,
  createCoupon, getCoupons,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.get('/sellers', getAllSellers);
router.put('/sellers/:id/approve', approveSeller);
router.get('/products', getAllProducts);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', adminUpdateOrderStatus);
router.post('/categories', createCategory);
router.post('/coupons', createCoupon);
router.get('/coupons', getCoupons);

export default router;
