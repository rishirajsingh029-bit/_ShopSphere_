import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Star, ShoppingCart, Heart, Sparkles, Minus, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { formatPrice, getEffectivePrice, getDiscount } from '../utils/helpers';
import { addToCart } from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/wishlistSlice';
import Button from '../components/ui/Button';
import ProductCard from '../components/product/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { products: wishlist } = useSelector((state) => state.wishlist);
  const [product, setProduct] = useState(null);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
        setReviewSummary(data.reviewSummary);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="skeleton h-96 rounded-xl" />
      </div>
    );
  }

  if (!product) return <div className="py-20 text-center">Product not found</div>;

  const price = getEffectivePrice(product);
  const discount = getDiscount(product.price, product.discountPrice);
  const isWishlisted = wishlist?.some((p) => (p._id || p) === product._id);

  const handleAddToCart = async () => {
    if (!user) return toast.error('Please login first');
    try {
      await dispatch(addToCart({ productId: product._id, quantity })).unwrap();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login first');
    try {
      const { data } = await api.post(`/products/${id}/reviews`, review);
      setReviewSummary(data.reviewSummary);
      toast.success('Review submitted!');
      setReview({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="mb-4 aspect-square overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
            <img
              src={product.images?.[selectedImage] || 'https://via.placeholder.com/600'}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex gap-2">
            {product.images?.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(i)}
                className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                  selectedImage === i ? 'border-primary-600' : 'border-transparent'
                }`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 text-sm text-gray-500">{product.brand}</p>
          <h1 className="mb-2 text-3xl font-bold">{product.name}</h1>

          <div className="mb-4 flex items-center gap-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < Math.round(product.ratings) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                />
              ))}
            </div>
            <span className="text-sm">{product.ratings?.toFixed(1)} ({product.numReviews} reviews)</span>
          </div>

          <div className="mb-6 flex items-center gap-3">
            <span className="text-3xl font-bold text-primary-600">{formatPrice(price)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-sm font-medium text-red-600">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>

          <p className="mb-6 text-gray-600 dark:text-gray-400">{product.description}</p>

          <div className="mb-4 text-sm">
            <span className="text-gray-500">Sold by: </span>
            <span className="font-medium">{product.sellerName || product.seller?.storeName}</span>
          </div>

          <div className="mb-4 text-sm">
            <span className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="mb-6 flex items-center gap-4">
            <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2">
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 font-medium">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="p-2">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={handleAddToCart} disabled={product.stock === 0} className="flex-1">
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (!user) return toast.error('Please login first');
                dispatch(toggleWishlist(product._id));
              }}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
            </Button>
          </div>
        </div>
      </div>

      {reviewSummary && (
        <div className="mt-12 rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary-600" />
            <h2 className="text-xl font-bold">AI Review Summary</h2>
          </div>
          <p className="text-gray-600 dark:text-gray-400">{reviewSummary.summary}</p>
          {reviewSummary.highlights && (
            <div className="mt-4 flex flex-wrap gap-2">
              {reviewSummary.highlights.positive?.map((w) => (
                <span key={w} className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  + {w}
                </span>
              ))}
              {reviewSummary.highlights.negative?.map((w) => (
                <span key={w} className="rounded-full bg-red-100 px-3 py-1 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-400">
                  - {w}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {user && (
        <form onSubmit={handleReview} className="mt-8 rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <h3 className="mb-4 font-semibold">Write a Review</h3>
          <select
            value={review.rating}
            onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
            className="mb-3 rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>{r} Stars</option>
            ))}
          </select>
          <textarea
            value={review.comment}
            onChange={(e) => setReview({ ...review, comment: e.target.value })}
            placeholder="Share your experience..."
            className="mb-3 w-full rounded-lg border border-gray-200 p-3 dark:border-gray-700 dark:bg-gray-900"
            rows={3}
            required
          />
          <Button type="submit">Submit Review</Button>
        </form>
      )}
    </div>
  );
}
