import asyncHandler from 'express-async-handler';
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import { getEffectivePrice } from '../utils/helpers.js';

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
};

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id })
    .populate({
      path: 'products',
      populate: { path: 'seller', select: 'storeName rating' },
    });
  res.json({ success: true, wishlist: wishlist || { products: [] } });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const wishlist = await getOrCreateWishlist(req.user._id);
  const index = wishlist.products.findIndex(
    (p) => p.toString() === req.params.productId
  );

  if (index > -1) {
    wishlist.products.splice(index, 1);
  } else {
    wishlist.products.push(req.params.productId);
  }

  await wishlist.save();
  res.json({
    success: true,
    isWishlisted: index === -1,
    wishlist,
  });
});

export const moveToCart = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [], savedForLater: [] });

  const existing = cart.items.find((i) => i.product.toString() === product._id.toString());
  if (!existing) {
    cart.items.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      price: product.price,
      discountPrice: getEffectivePrice(product),
      quantity: 1,
      stock: product.stock,
      seller: product.seller,
    });
  }

  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = wishlist.products.filter(
    (p) => p.toString() !== req.params.productId
  );

  await Promise.all([cart.save(), wishlist.save()]);
  res.json({ success: true, message: 'Moved to cart' });
});
