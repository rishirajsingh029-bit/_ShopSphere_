import express from 'express';
import {
  createOrder, verifyPayment, getMyOrders, getOrderById,
  mockPayOrder, validateCoupon,
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.post('/', createOrder);
router.post('/verify-payment', verifyPayment);
router.post('/validate-coupon', validateCoupon);
router.get('/', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/mock-pay', mockPayOrder);

export default router;
