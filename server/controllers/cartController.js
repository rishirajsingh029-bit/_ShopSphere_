import asyncHandler from 'express-async-handler';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { getEffectivePrice } from '../utils/helpers.js';

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [], savedForLater: [] });
  return cart;
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  await cart.populate('items.product', 'name images price discountPrice stock');
  res.json({ success: true, cart });
});

export const addToCart = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.body.productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found');
  }

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.product.toString() === product._id.toString());
  const qty = Number(req.body.quantity) || 1;

  if (existing) {
    existing.quantity = Math.min(existing.quantity + qty, product.stock);
  } else {
    cart.items.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      price: product.price,
      discountPrice: getEffectivePrice(product),
      quantity: Math.min(qty, product.stock),
      stock: product.stock,
      seller: product.seller,
    });
  }

  await cart.save();
  res.json({ success: true, cart });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Item not found in cart');
  }

  const newQty = Number(req.body.quantity);
  if (newQty <= 0) {
    cart.items.pull(req.params.itemId);
  } else {
    item.quantity = Math.min(newQty, item.stock);
  }

  await cart.save();
  res.json({ success: true, cart });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items.pull(req.params.itemId);
  await cart.save();
  res.json({ success: true, cart });
});

export const saveForLater = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }

  cart.savedForLater.push({
    product: item.product,
    name: item.name,
    image: item.image,
    price: item.price,
    discountPrice: item.discountPrice,
    seller: item.seller,
  });
  cart.items.pull(req.params.itemId);
  await cart.save();
  res.json({ success: true, cart });
});

export const moveToCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const saved = cart.savedForLater.id(req.params.itemId);
  if (!saved) {
    res.status(404);
    throw new Error('Saved item not found');
  }

  const product = await Product.findById(saved.product);
  cart.items.push({
    product: saved.product,
    name: saved.name,
    image: saved.image,
    price: saved.price,
    discountPrice: saved.discountPrice,
    quantity: 1,
    stock: product?.stock || 1,
    seller: saved.seller,
  });
  cart.savedForLater.pull(req.params.itemId);
  await cart.save();
  res.json({ success: true, cart });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  res.json({ success: true, cart });
});
