import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus, Trash2, Bookmark, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCart, updateCartItem, removeFromCart } from '../store/slices/cartSlice';
import { formatPrice } from '../utils/helpers';
import Button from '../components/ui/Button';
import api from '../api/axios';

export default function CartPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, savedForLater, loading } = useSelector((state) => state.cart);

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [user, dispatch]);

  if (!user) {
    return (
      <div className="py-20 text-center">
        <p className="mb-4">Please login to view your cart</p>
        <Link to="/login"><Button>Login</Button></Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + (i.discountPrice || i.price) * i.quantity, 0);

  const handleUpdateQty = async (itemId, quantity) => {
    try {
      await dispatch(updateCartItem({ itemId, quantity })).unwrap();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await dispatch(removeFromCart(itemId)).unwrap();
      toast.success('Item removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveForLater = async (itemId) => {
    try {
      await api.post(`/cart/${itemId}/save-for-later`);
      dispatch(fetchCart());
      toast.success('Saved for later');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-8"><div className="skeleton h-64 rounded-xl" /></div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <p className="mb-4 text-gray-500">Your cart is empty</p>
          <Link to="/products"><Button>Continue Shopping</Button></Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div key={item._id} className="flex gap-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                <img src={item.image} alt={item.name} className="h-24 w-24 rounded-lg object-cover" />
                <div className="flex-1">
                  <h3 className="font-medium">{item.name}</h3>
                  <p className="text-lg font-bold text-primary-600">
                    {formatPrice(item.discountPrice || item.price)}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700">
                      <button onClick={() => handleUpdateQty(item._id, item.quantity - 1)} className="p-1.5">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-3 text-sm">{item.quantity}</span>
                      <button onClick={() => handleUpdateQty(item._id, item.quantity + 1)} className="p-1.5">
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button onClick={() => handleSaveForLater(item._id)} className="text-sm text-gray-500 hover:text-primary-600">
                      <Bookmark className="inline h-4 w-4" /> Save
                    </button>
                    <button onClick={() => handleRemove(item._id)} className="text-sm text-red-500 hover:text-red-600">
                      <Trash2 className="inline h-4 w-4" /> Remove
                    </button>
                  </div>
                </div>
                <p className="font-bold">
                  {formatPrice((item.discountPrice || item.price) * item.quantity)}
                </p>
              </div>
            ))}

            {savedForLater?.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-4 text-lg font-semibold">Saved for Later</h2>
                {savedForLater.map((item) => (
                  <div key={item._id} className="mb-3 flex gap-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                    <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg object-cover" />
                    <div className="flex-1">
                      <h3 className="text-sm font-medium">{item.name}</h3>
                      <p className="text-primary-600">{formatPrice(item.discountPrice || item.price)}</p>
                    </div>
                    <button
                      onClick={async () => {
                        await api.post(`/cart/${item._id}/move-to-cart`);
                        dispatch(fetchCart());
                      }}
                      className="text-sm text-primary-600 hover:underline"
                    >
                      Move to Cart
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Delivery</span>
                <span>{subtotal >= 500 ? 'FREE' : formatPrice(49)}</span>
              </div>
            </div>
            <hr className="my-4 border-gray-200 dark:border-gray-700" />
            <div className="mb-6 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{formatPrice(subtotal + (subtotal >= 500 ? 0 : 49))}</span>
            </div>
            <Link to="/checkout">
              <Button className="w-full">Proceed to Checkout</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
