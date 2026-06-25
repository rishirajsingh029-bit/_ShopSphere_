import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Seller from '../models/Seller.js';
import Category from '../models/Category.js';
import Coupon from '../models/Coupon.js';
import { notifyOrderUpdate } from '../utils/notifications.js';

export const getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalSellers,
    totalProducts,
    totalOrders,
    paidOrders,
    categories,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Seller.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.find({ isPaid: true }),
    Category.find().sort({ productCount: -1 }).limit(5),
  ]);

  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const activeUsers = await User.countDocuments({
    updatedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
  });

  const repeatCustomers = await Order.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: '$user', count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $count: 'repeatCustomers' },
  ]);

  const monthlyRevenue = {};
  paidOrders.forEach((order) => {
    const month = new Date(order.createdAt).toLocaleString('en', { month: 'short', year: 'numeric' });
    monthlyRevenue[month] = (monthlyRevenue[month] || 0) + order.totalPrice;
  });

  res.json({
    success: true,
    analytics: {
      totalUsers,
      totalSellers,
      totalProducts,
      totalOrders,
      totalRevenue,
      activeUsers,
      conversionRate: totalUsers > 0 ? ((paidOrders.length / totalUsers) * 100).toFixed(1) : 0,
      repeatCustomers: repeatCustomers[0]?.repeatCustomers || 0,
      topCategories: categories,
      monthlyRevenue: Object.entries(monthlyRevenue).map(([month, revenue]) => ({ month, revenue })),
      recentOrders: paidOrders.slice(-10).reverse(),
    },
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json({ success: true, users });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
  res.json({ success: true, user });
});

export const getAllSellers = asyncHandler(async (req, res) => {
  const sellers = await Seller.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ success: true, sellers });
});

export const approveSeller = asyncHandler(async (req, res) => {
  const seller = await Seller.findByIdAndUpdate(
    req.params.id,
    { isApproved: true, isVerified: true },
    { new: true }
  );
  res.json({ success: true, seller });
});

export const getAllProducts = asyncHandler(async (req, res) => {
  const products = await Product.find().populate('seller', 'storeName').sort({ createdAt: -1 });
  res.json({ success: true, products });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = req.body.status;
  order.statusHistory.push({ status: req.body.status, note: req.body.note || 'Updated by admin' });
  if (req.body.status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }
  await order.save();

  await notifyOrderUpdate(req.app.get('io'), order, req.body.status);
  res.json({ success: true, order });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, coupon });
});

export const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});
