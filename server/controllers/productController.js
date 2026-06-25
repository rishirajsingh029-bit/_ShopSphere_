import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Seller from '../models/Seller.js';
import User from '../models/User.js';
import { slugify, paginate, getEffectivePrice } from '../utils/helpers.js';
import { uploadMultipleImages } from '../utils/uploadImage.js';
import { aiProductSearch, summarizeReviews } from '../utils/aiService.js';

export const getProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query.page, req.query.limit);
  const filter = { isActive: true };

  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }
  if (req.query.category) filter.category = req.query.category;
  if (req.query.brand) filter.brand = new RegExp(req.query.brand, 'i');
  if (req.query.seller) filter.seller = req.query.seller;
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }
  if (req.query.minRating) filter.ratings = { $gte: Number(req.query.minRating) };

  let sort = {};
  switch (req.query.sort) {
    case 'price_asc': sort = { price: 1 }; break;
    case 'price_desc': sort = { price: -1 }; break;
    case 'popular': sort = { soldCount: -1 }; break;
    case 'rating': sort = { ratings: -1 }; break;
    case 'newest':
    default: sort = { createdAt: -1 }; break;
  }

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit)
      .populate('category', 'name slug')
      .populate('seller', 'storeName rating'),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    page,
    pages: Math.ceil(total / limit),
    total,
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('seller', 'storeName rating storeLogo')
    .populate('reviews.user', 'name avatar');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  product.views += 1;
  await product.save();

  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: {
        viewedProducts: product._id,
        viewedCategories: product.category?._id?.toString(),
      },
    });
  }

  const reviewSummary = summarizeReviews(product.reviews);
  res.json({ success: true, product, reviewSummary });
});

export const createProduct = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user._id });
  if (!seller?.isApproved) {
    res.status(403);
    throw new Error('Seller account not approved yet');
  }

  const category = await Category.findById(req.body.category);
  if (!category) {
    res.status(400);
    throw new Error('Invalid category');
  }

  let images = [];
  if (req.files?.length) {
    images = await uploadMultipleImages(req.files);
  } else if (req.body.images) {
    images = JSON.parse(req.body.images);
  }

  const price = Number(req.body.price);
  const discountPercent = Number(req.body.discountPercent) || 0;
  const discountPrice = discountPercent > 0
    ? Math.round(price * (1 - discountPercent / 100))
    : Number(req.body.discountPrice) || 0;

  const product = await Product.create({
    name: req.body.name,
    slug: slugify(req.body.name) + '-' + Date.now(),
    description: req.body.description,
    category: category._id,
    categoryName: category.name,
    price,
    discountPrice,
    discountPercent,
    brand: req.body.brand,
    stock: Number(req.body.stock),
    images,
    seller: seller._id,
    sellerName: seller.storeName,
    tags: req.body.tags ? JSON.parse(req.body.tags) : [],
  });

  seller.totalProducts += 1;
  await seller.save();
  category.productCount += 1;
  await category.save();

  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const seller = await Seller.findOne({ user: req.user._id });
  if (product.seller.toString() !== seller?._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this product');
  }

  if (req.files?.length) {
    const newImages = await uploadMultipleImages(req.files);
    product.images = [...product.images, ...newImages];
  }

  const fields = ['name', 'description', 'brand', 'stock', 'discountPercent', 'isActive'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) product[f] = req.body[f];
  });
  if (req.body.price) product.price = Number(req.body.price);
  if (req.body.discountPercent) {
    product.discountPercent = Number(req.body.discountPercent);
    product.discountPrice = Math.round(product.price * (1 - product.discountPercent / 100));
  }

  await product.save();
  res.json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const seller = await Seller.findOne({ user: req.user._id });
  if (product.seller.toString() !== seller?._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  product.isActive = false;
  await product.save();
  res.json({ success: true, message: 'Product deactivated' });
});

export const addReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );
  if (alreadyReviewed) {
    res.status(400);
    throw new Error('Product already reviewed');
  }

  product.reviews.push({
    user: req.user._id,
    name: req.user.name,
    rating: Number(req.body.rating),
    comment: req.body.comment,
  });

  product.numReviews = product.reviews.length;
  product.ratings =
    product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;

  await product.save();
  const reviewSummary = summarizeReviews(product.reviews);
  res.status(201).json({ success: true, reviewSummary });
});

export const aiSearch = asyncHandler(async (req, res) => {
  const { products, parsedIntent } = await aiProductSearch(req.query.q);
  res.json({ success: true, products, parsedIntent });
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.json({ success: true, categories });
});

export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true, isFeatured: true })
    .limit(8)
    .populate('category', 'name slug')
    .populate('seller', 'storeName rating');
  res.json({ success: true, products });
});
