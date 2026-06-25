import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { getRecommendations, aiProductSearch, summarizeReviews } from '../utils/aiService.js';

export const getRecommendationsForUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const recommendations = await getRecommendations(req.user._id, user);
  res.json({ success: true, recommendations });
});

export const smartSearch = asyncHandler(async (req, res) => {
  const { products, parsedIntent } = await aiProductSearch(req.query.q);
  res.json({ success: true, products, parsedIntent, query: req.query.q });
});

export const getReviewSummary = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const summary = summarizeReviews(product.reviews);
  res.json({ success: true, summary });
});

export const trackCategoryView = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { viewedCategories: req.body.category },
  });
  res.json({ success: true });
});
