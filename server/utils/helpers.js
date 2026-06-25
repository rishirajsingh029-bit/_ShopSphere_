export const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const paginate = (page = 1, limit = 12) => {
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;
  return { page: pageNum, limit: limitNum, skip };
};

export const getEffectivePrice = (product) =>
  product.discountPrice > 0 ? product.discountPrice : product.price;

export const calculateTax = (amount, rate = 0.18) => Math.round(amount * rate * 100) / 100;

export const calculateShipping = (itemsPrice) => {
  if (itemsPrice >= 500) return 0;
  return 49;
};

export const ORDER_STATUSES = [
  'ordered',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
];

export const STATUS_LABELS = {
  ordered: 'Ordered',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
