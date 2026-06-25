import asyncHandler from 'express-async-handler';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import Seller from '../models/Seller.js';
import { calculateTax, calculateShipping, getEffectivePrice } from '../utils/helpers.js';
import { notifyOrderUpdate, notifySellerNewOrder } from '../utils/notifications.js';

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID) return null;
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

export const createOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart?.items?.length) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  const user = await User.findById(req.user._id);
  const address = req.body.shippingAddress ||
    user.addresses.find((a) => a.isDefault) ||
    user.addresses[0];

  if (!address) {
    res.status(400);
    throw new Error('Please add a shipping address');
  }

  let itemsPrice = 0;
  const orderItems = [];

  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product || product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${item.name}`);
    }
    const price = getEffectivePrice(product);
    itemsPrice += price * item.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      price,
      quantity: item.quantity,
      seller: product.seller,
    });
  }

  let discountAmount = 0;
  let couponDoc = null;
  if (req.body.couponCode) {
    couponDoc = await Coupon.findOne({
      code: req.body.couponCode.toUpperCase(),
      isActive: true,
      validUntil: { $gte: new Date() },
    });
    if (couponDoc && itemsPrice >= couponDoc.minOrderAmount) {
      if (couponDoc.discountType === 'percentage') {
        discountAmount = (itemsPrice * couponDoc.discountValue) / 100;
        if (couponDoc.maxDiscount) discountAmount = Math.min(discountAmount, couponDoc.maxDiscount);
      } else {
        discountAmount = couponDoc.discountValue;
      }
      couponDoc.usedCount += 1;
      await couponDoc.save();
    }
  }

  const taxableAmount = itemsPrice - discountAmount;
  const taxPrice = calculateTax(taxableAmount);
  const shippingPrice = calculateShipping(itemsPrice);
  const totalPrice = Math.round((taxableAmount + taxPrice + shippingPrice) * 100) / 100;

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress: address,
    itemsPrice,
    taxPrice,
    shippingPrice,
    discountAmount,
    totalPrice,
    coupon: couponDoc?._id,
    statusHistory: [{ status: 'ordered', note: 'Order placed successfully' }],
  });

  const razorpay = getRazorpay();
  let razorpayOrder = null;

  if (razorpay) {
    razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalPrice * 100),
      currency: 'INR',
      receipt: order._id.toString(),
    });
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();
  }

  res.status(201).json({
    success: true,
    order,
    razorpayOrder,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  const body = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expectedSignature !== razorpay_signature && process.env.RAZORPAY_KEY_SECRET) {
    res.status(400);
    throw new Error('Invalid payment signature');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentResult = {
    id: razorpay_payment_id,
    status: 'completed',
    email: req.user.email,
  };
  await order.save();

  for (const item of order.orderItems) {
    const product = await Product.findById(item.product);
    if (product) {
      product.stock -= item.quantity;
      product.soldCount += item.quantity;
      await product.save();
    }
    const seller = await Seller.findById(item.seller);
    if (seller) {
      seller.totalSales += item.price * item.quantity;
      await seller.save();
      await notifySellerNewOrder(req.app.get('io'), seller._id, order);
    }
  }

  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  await notifyOrderUpdate(req.app.get('io'), order, order.status);

  req.app.get('io').to(`user_${req.user._id}`).emit('orderUpdate', order);

  res.json({ success: true, order });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('orderItems.product');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }
  res.json({ success: true, order });
});

export const mockPayOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentResult = { id: 'mock_' + Date.now(), status: 'completed' };
  await order.save();

  for (const item of order.orderItems) {
    const product = await Product.findById(item.product);
    if (product) {
      product.stock -= item.quantity;
      product.soldCount += item.quantity;
      await product.save();
    }
  }

  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.json({ success: true, order });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findOne({
    code: req.body.code.toUpperCase(),
    isActive: true,
    validUntil: { $gte: new Date() },
  });

  if (!coupon || coupon.usedCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('Invalid or expired coupon');
  }

  res.json({ success: true, coupon });
});
