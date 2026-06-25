import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchWishlist } from '../store/slices/wishlistSlice';
import { addToCart } from '../store/slices/cartSlice';
import ProductCard from '../components/product/ProductCard';
import Button from '../components/ui/Button';
import api from '../api/axios';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { products } = useSelector((state) => state.wishlist);

  useEffect(() => {
    if (user) dispatch(fetchWishlist());
  }, [user, dispatch]);

  if (!user) {
    return (
      <div className="py-20 text-center">
        <Heart className="mx-auto mb-4 h-16 w-16 text-gray-300" />
        <p className="mb-4">Login to view your wishlist</p>
        <Link to="/login"><Button>Login</Button></Link>
      </div>
    );
  }

  const handleMoveToCart = async (productId) => {
    try {
      await api.post(`/wishlist/${productId}/move-to-cart`);
      dispatch(fetchWishlist());
      toast.success('Moved to cart!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">My Wishlist</h1>

      {!products?.length ? (
        <div className="py-16 text-center">
          <Heart className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <p className="mb-4 text-gray-500">Your wishlist is empty</p>
          <Link to="/products"><Button>Browse Products</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <div key={product._id} className="relative">
              <ProductCard product={product} />
              <button
                onClick={() => handleMoveToCart(product._id)}
                className="absolute bottom-16 left-4 right-4 flex items-center justify-center gap-1 rounded-lg bg-white/90 py-2 text-xs font-medium text-primary-600 shadow dark:bg-gray-900/90"
              >
                <ShoppingCart className="h-3 w-3" /> Move to Cart
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
