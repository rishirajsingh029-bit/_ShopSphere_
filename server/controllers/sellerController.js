import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Seller from '../models/Seller.js';
import { notifyOrderUpdate } from '../utils/notifications.js';
import { ORDER_STATUSES } from '../utils/helpers.js';

export const getSellerDashboard = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user._id });
  if (!seller) {
    res.status(404);
    throw new Error('Seller profile not found');
  }

  const products = await Product.find({ seller: seller._id, isActive: true });
  const productIds = products.map((p) => p._id);

  const orders = await Order.find({
    'orderItems.seller': seller._id,
    isPaid: true,
  }).sort({ createdAt: -1 });

  let totalRevenue = 0;
  const monthlySales = {};
  const productSales = {};

  orders.forEach((order) => {
    order.orderItems.forEach((item) => {
      if (item.seller?.toString() === seller._id.toString()) {
        const revenue = item.price * item.quantity;
        totalRevenue += revenue;

        const month = new Date(order.createdAt).toLocaleString('en', { month: 'short', year: 'numeric' });
        monthlySales[month] = (monthlySales[month] || 0) + revenue;

        const name = item.name;
        productSales[name] = (productSales[name] || 0) + item.quantity;
      }
    });
  });

  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, sold]) => ({ name, sold }));

  const lowStock = products.filter((p) => p.stock <= 5);

  res.json({
    success: true,
    dashboard: {
      totalRevenue,
      totalOrders: orders.length,
      totalProducts: products.length,
      lowStockCount: lowStock.length,
      topProducts,
      monthlySales: Object.entries(monthlySales).map(([month, revenue]) => ({ month, revenue })),
      recentOrders: orders.slice(0, 10),
      inventory: products,
    },
  });
});

export const getSellerOrders = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user._id });
  const orders = await Order.find({
    'orderItems.seller': seller._id,
    isPaid: true,
  }).sort({ createdAt: -1 }).populate('user', 'name email');
  res.json({ success: true, orders });
});

export const getSellerProducts = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user._id });
  const products = await Product.find({ seller: seller._id }).sort({ createdAt: -1 });
  res.json({ success: true, products });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const seller = await Seller.findOne({ user: req.user._id });
  const hasSellerItems = order.orderItems.some(
    (i) => i.seller?.toString() === seller._id.toString()
  );

  if (!hasSellerItems && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  order.status = status;
  order.statusHistory.push({ status, note: req.body.note || '' });
  if (status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }
  await order.save();

  await notifyOrderUpdate(req.app.get('io'), order, status);
  req.app.get('io').to(`user_${order.user}`).emit('orderUpdate', order);

  res.json({ success: true, order });
});

export const updateSellerProfile = asyncHandler(async (req, res) => {
  const seller = await Seller.findOneAndUpdate(
    { user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  res.json({ success: true, seller });
});

export const getSellerProfile = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user._id });
  res.json({ success: true, seller });
});
