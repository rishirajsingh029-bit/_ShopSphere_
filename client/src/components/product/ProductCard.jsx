import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { formatPrice, getEffectivePrice, getDiscount } from '../../utils/helpers';
import { addToCart } from '../../store/slices/cartSlice';
import { toggleWishlist } from '../../store/slices/wishlistSlice';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { products: wishlist } = useSelector((state) => state.wishlist);
  const price = getEffectivePrice(product);
  const discount = getDiscount(product.price, product.discountPrice);
  const isWishlisted = wishlist?.some((p) => (p._id || p) === product._id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }
    try {
      await dispatch(addToCart({ productId: product._id })).unwrap();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login first');
      return;
    }
    try {
      await dispatch(toggleWishlist(product._id)).unwrap();
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
    >
      <Link to={`/products/${product._id}`}>
        <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/400'}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          {discount > 0 && (
            <span className="absolute left-2 top-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
              -{discount}%
            </span>
          )}
          <button
            onClick={handleWishlist}
            className="absolute right-2 top-2 rounded-full bg-white/90 p-2 shadow-md transition hover:scale-110 dark:bg-gray-900/90"
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
          </button>
          <div className="absolute left-2 bottom-2 rounded-full bg-slate-950/90 px-3 py-1 text-xs text-white">
            {product.sellerName || product.seller?.storeName || 'ShopSphere Seller'}
          </div>
        </div>

        <div className="p-4">
          <div className="mb-2 flex flex-wrap gap-2">
            {product.isFeatured && (
              <span className="rounded-full bg-primary-100 px-2 py-1 text-[10px] font-bold uppercase text-primary-700">
                Featured
              </span>
            )}
            <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase ${product.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
              {product.stock > 0 ? 'In stock' : 'Out of stock'}
            </span>
          </div>
          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">{product.brand}</p>
          <h3 className="mb-2 line-clamp-2 text-sm font-medium">{product.name}</h3>

          <div className="mb-2 flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium">{product.ratings?.toFixed(1)}</span>
            <span className="text-xs text-gray-400">({product.numReviews})</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-primary-600">{formatPrice(price)}</span>
            {discount > 0 && (
              <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
            )}
          </div>
        </div>
      </Link>

      <div className="px-4 pb-4">
        <button
          onClick={handleAddToCart}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-600 py-2 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-primary-700"
        >
          <ShoppingCart className="h-4 w-4" /> Add to Cart
        </button>
      </div>
    </motion.div>
  );
}
