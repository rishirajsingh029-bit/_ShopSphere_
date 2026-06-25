import Product from '../models/Product.js';
import Order from '../models/Order.js';

const parseNaturalLanguageQuery = (query) => {
  const q = query.toLowerCase();
  const filters = {};

  const underMatch = q.match(/under\s+(\d+)/);
  const aboveMatch = q.match(/above\s+(\d+)/);
  const betweenMatch = q.match(/between\s+(\d+)\s+and\s+(\d+)/);

  if (underMatch) filters.maxPrice = parseInt(underMatch[1], 10);
  if (aboveMatch) filters.minPrice = parseInt(aboveMatch[1], 10);
  if (betweenMatch) {
    filters.minPrice = parseInt(betweenMatch[1], 10);
    filters.maxPrice = parseInt(betweenMatch[2], 10);
  }

  const ratingMatch = q.match(/(\d)\s*star/);
  if (ratingMatch) filters.minRating = parseInt(ratingMatch[1], 10);

  const categoryKeywords = {
    electronics: ['phone', 'laptop', 'electronic', 'gadget', 'headphone', 'earphone'],
    fashion: ['shirt', 'shoe', 'shoes', 'dress', 'jeans', 'clothing', 'wear'],
    home: ['furniture', 'decor', 'kitchen', 'home'],
    books: ['book', 'novel', 'reading'],
    sports: ['sport', 'fitness', 'gym', 'cricket', 'football'],
    beauty: ['beauty', 'skincare', 'makeup', 'cosmetic'],
  };

  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((kw) => q.includes(kw))) {
      filters.categoryHint = cat;
      break;
    }
  }

  const stopWords = new Set([
    'under', 'above', 'between', 'and', 'the', 'a', 'an', 'for', 'with',
    'star', 'stars', 'rating', 'best', 'cheap', 'good', 'quality',
  ]);
  const searchTerms = q
    .replace(/under\s+\d+|above\s+\d+|between\s+\d+\s+and\s+\d+|\d\s*star/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w))
    .join(' ');

  filters.searchTerms = searchTerms.trim();
  return filters;
};

export const aiProductSearch = async (query, options = {}) => {
  const parsed = parseNaturalLanguageQuery(query);
  const filter = { isActive: true };

  if (parsed.minPrice || parsed.maxPrice) {
    filter.price = {};
    if (parsed.minPrice) filter.price.$gte = parsed.minPrice;
    if (parsed.maxPrice) filter.price.$lte = parsed.maxPrice;
  }
  if (parsed.minRating) filter.ratings = { $gte: parsed.minRating };

  let products;
  if (parsed.searchTerms) {
    products = await Product.find({
      ...filter,
      $text: { $search: parsed.searchTerms },
    })
      .populate('category', 'name slug')
      .populate('seller', 'storeName rating')
      .limit(options.limit || 20);
  }

  if (!products?.length) {
    const regex = parsed.searchTerms
      ? new RegExp(parsed.searchTerms.split(' ').join('|'), 'i')
      : new RegExp(query, 'i');
    products = await Product.find({
      ...filter,
      $or: [{ name: regex }, { brand: regex }, { description: regex }, { tags: regex }],
    })
      .populate('category', 'name slug')
      .populate('seller', 'storeName rating')
      .limit(options.limit || 20);
  }

  return { products, parsedIntent: parsed };
};

export const getRecommendations = async (userId, user) => {
  const filter = { isActive: true };
  const viewedCategories = user?.viewedCategories || [];
  const viewedProducts = user?.viewedProducts || [];

  const pastOrders = await Order.find({ user: userId, isPaid: true })
    .populate('orderItems.product');
  const purchasedCategories = new Set();
  const purchasedProductIds = new Set();

  pastOrders.forEach((order) => {
    order.orderItems.forEach((item) => {
      if (item.product) {
        purchasedProductIds.add(item.product._id?.toString() || item.product.toString());
      }
    });
  });

  if (viewedProducts.length) {
    const viewed = await Product.find({ _id: { $in: viewedProducts } }).select('category');
    viewed.forEach((p) => {
      if (p.category) purchasedCategories.add(p.category.toString());
    });
  }
  viewedCategories.forEach((c) => purchasedCategories.add(c));

  if (purchasedCategories.size > 0) {
    filter.category = { $in: Array.from(purchasedCategories) };
  }
  if (purchasedProductIds.size > 0) {
    filter._id = { $nin: Array.from(purchasedProductIds) };
  }

  let recommendations = await Product.find(filter)
    .sort({ soldCount: -1, ratings: -1 })
    .limit(12)
    .populate('category', 'name slug')
    .populate('seller', 'storeName rating');

  if (recommendations.length < 6) {
    const popular = await Product.find({ isActive: true })
      .sort({ soldCount: -1, ratings: -1 })
      .limit(12)
      .populate('category', 'name slug')
      .populate('seller', 'storeName rating');
    recommendations = popular;
  }

  return recommendations;
};

const POSITIVE_WORDS = [
  'good', 'great', 'excellent', 'amazing', 'love', 'comfort', 'quality',
  'comfortable', 'durable', 'worth', 'perfect', 'best', 'nice', 'awesome',
];
const NEGATIVE_WORDS = [
  'bad', 'poor', 'worst', 'delay', 'late', 'broken', 'cheap', 'disappoint',
  'uncomfortable', 'defect', 'fake', 'return', 'complaint', 'issue', 'problem',
];

export const summarizeReviews = (reviews) => {
  if (!reviews?.length) {
    return { summary: 'No reviews yet for this product.', sentiment: 'neutral', highlights: [] };
  }

  const positive = [];
  const negative = [];
  const allText = reviews.map((r) => r.comment.toLowerCase()).join(' ');

  POSITIVE_WORDS.forEach((word) => {
    if (allText.includes(word)) positive.push(word);
  });
  NEGATIVE_WORDS.forEach((word) => {
    if (allText.includes(word)) negative.push(word);
  });

  const avgRating =
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  let summary = `Based on ${reviews.length} reviews (avg ${avgRating.toFixed(1)}/5): `;

  if (positive.length) {
    summary += `Customers liked ${[...new Set(positive)].slice(0, 4).join(', ')}. `;
  }
  if (negative.length) {
    summary += `Some complained about ${[...new Set(negative)].slice(0, 4).join(', ')}.`;
  }
  if (!positive.length && !negative.length) {
    summary += 'Reviews are mixed with varied feedback from customers.';
  }

  const sentiment =
    avgRating >= 4 ? 'positive' : avgRating >= 3 ? 'neutral' : 'negative';

  return {
    summary: summary.trim(),
    sentiment,
    avgRating: Math.round(avgRating * 10) / 10,
    totalReviews: reviews.length,
    highlights: {
      positive: [...new Set(positive)].slice(0, 5),
      negative: [...new Set(negative)].slice(0, 5),
    },
  };
};
